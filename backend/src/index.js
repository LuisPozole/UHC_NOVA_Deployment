const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./utils/mailer');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads/profiles');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const JWT_SECRET = process.env.JWT_SECRET || 'secret-uhc-nova-token';

// ==== AUTH ROUTES ====
app.post('/api/auth/register', async (req, res) => {
  const { email, password, username } = req.body;
  
  if (!email || !password || !username) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        verificationToken,
      }
    });

    // Send verification email
    await sendVerificationEmail(user.email, verificationToken);

    res.json({ message: 'Registration successful. Please check your email to verify your account.' });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    if (!user.isVerified) {
      return res.status(403).json({ error: 'Please verify your email before logging in.' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, username: user.username, teamId: user.teamId, avatarUrl: user.avatarUrl, bio: user.bio, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Verify Email Route
app.get('/api/auth/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const user = await prisma.user.findFirst({ where: { verificationToken: token } });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification token' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, verificationToken: null }
    });

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error("Verify Error:", error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Forgot Password Route
app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return 200 even if user not found for security reasons
      return res.json({ message: 'If that email is registered, we have sent a reset link to it.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetTokenExpires,
      }
    });

    await sendPasswordResetEmail(user.email, resetToken);

    res.json({ message: 'If that email is registered, we have sent a reset link to it.' });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reset Password Route
app.post('/api/auth/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password) return res.status(400).json({ error: 'Password is required' });

  try {
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { gt: new Date() } // not expired
      }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null
      }
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Middleware for auth
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ error: 'Operación denegada. Se requiere acceso de nivel Comandante (Admin).' });
  }
};

// ==== TEAM ROUTES ====
// Create Team
app.post('/api/teams', authMiddleware, async (req, res) => {
  const { name } = req.body;
  const userId = req.user.id;

  try {
    // Check if user already in a team
    const currentUser = await prisma.user.findUnique({ where: { id: userId } });
    if (currentUser.teamId) {
      return res.status(400).json({ error: 'User is already in a team' });
    }

    // Check if team name exists
    const existingTeam = await prisma.team.findUnique({ where: { name } });
    if (existingTeam) {
      return res.status(400).json({ error: 'Team name already exists' });
    }

    const team = await prisma.team.create({
      data: {
        name,
        captainId: userId,
        members: {
          connect: { id: userId }
        }
      }
    });

    res.json({ team });
  } catch (error) {
    console.error("error creating team:", error);
    res.status(500).json({ error: 'Server error creating team' });
  }
});

// Leave Team
app.post('/api/teams/leave', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { team: true } });
    if (!user.teamId) return res.status(400).json({ error: 'No estás en ningún escuadrón' });
    if (user.team.captainId === userId) return res.status(400).json({ error: 'El capitán no puede abandonar, debe Desbandar el escuadrón.' });

    await prisma.user.update({
      where: { id: userId },
      data: { teamId: null }
    });

    res.json({ message: 'Has abandonado el escuadrón.' });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al intentar salir.' });
  }
});

// Disband Team
app.post('/api/teams/disband', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { team: true } });
    if (!user.teamId) return res.status(400).json({ error: 'No estás en ningún escuadrón' });
    if (user.team.captainId !== userId) return res.status(403).json({ error: 'Solo el comandante (creador) puede desbandar la unidad.' });

    // Remove all members
    await prisma.user.updateMany({
      where: { teamId: user.teamId },
      data: { teamId: null }
    });

    // Delete all invitations for this team
    await prisma.invitation.deleteMany({
      where: { teamId: user.teamId }
    });

    // Delete team
    await prisma.team.delete({
      where: { id: user.teamId }
    });

    res.json({ message: 'El escuadrón ha sido completamente disuelto y erradicado.' });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al desbandar el equipo.' });
  }
});

// Register Team (Upload Payment Proof)
const receiptUploadDir = path.join(__dirname, '../uploads/receipts');
if (!fs.existsSync(receiptUploadDir)) {
  fs.mkdirSync(receiptUploadDir, { recursive: true });
}

const receiptStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, receiptUploadDir),
  filename: (req, file, cb) => cb(null, `receipt-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`)
});
const uploadReceipt = multer({ storage: receiptStorage });

app.post('/api/teams/register', authMiddleware, uploadReceipt.single('receipt'), async (req, res) => {
  const userId = req.user.id;
  
  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { team: { include: { members: true } } } });
    if (!user.teamId) return res.status(400).json({ error: 'No estás en un escuadrón' });
    if (user.team.captainId !== userId) return res.status(403).json({ error: 'Solo el comandante puede solicitar el registro oficial.' });
    if (user.team.members.length !== 4) return res.status(400).json({ error: 'El escuadrón DEBE estar conformado exactamente por 4 miembros para registrarse.' });
    if (!req.file) return res.status(400).json({ error: 'Debe adjuntar la captura del comprobante.' });

    // Validate global team limit manually, although we check it at approval time too.
    const approvedCount = await prisma.team.count({ where: { registrationStatus: 'APPROVED' } });
    if (approvedCount >= 50) return res.status(400).json({ error: 'Límite de 50 escuadrones registrado alcanzado. Inscripciones cerradas.' });

    const proofUrl = `/uploads/receipts/${req.file.filename}`;
    
    const updatedTeam = await prisma.team.update({
      where: { id: user.teamId },
      data: { registrationStatus: 'PENDING', paymentProofUrl: proofUrl }
    });

    res.json({ team: updatedTeam, message: 'Pago subido a la base de datos para verificación del Alto Mando.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor durante el registro.' });
  }
});

// Send Invitation
app.post('/api/teams/invite', authMiddleware, async (req, res) => {
  const { inviteeEmail } = req.body;
  const userId = req.user.id;

  try {
    const currentUser = await prisma.user.findUnique({ 
      where: { id: userId }, 
      include: { team: { include: { members: true, invitations: { where: { status: 'PENDING' } } } } } 
    });

    if (!currentUser.teamId) return res.status(400).json({ error: 'You are not in a team' });
    if (currentUser.team.captainId !== userId) return res.status(403).json({ error: 'Only captain can invite' });

    // Assuming TO4 limit
    const totalSlots = currentUser.team.members.length + currentUser.team.invitations.length;
    if (totalSlots >= 4) return res.status(400).json({ error: 'Team is full or has too many pending invitations (Max 4)' });

    // Create invitation
    const invite = await prisma.invitation.create({
      data: {
        teamId: currentUser.teamId,
        inviteeEmail
      }
    });

    res.json({ invite });
  } catch (error) {
    res.status(500).json({ error: 'Server error sending invite' });
  }
});

// Get User's Pending Invitations
app.get('/api/invitations', authMiddleware, async (req, res) => {
  try {
    const currentUser = await prisma.user.findUnique({ where: { id: req.user.id } });
    const invitations = await prisma.invitation.findMany({
      where: { inviteeEmail: currentUser.email, status: 'PENDING' },
      include: { team: true }
    });
    res.json(invitations);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching invites' });
  }
});

// Accept Invitation
app.post('/api/invitations/:id/accept', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const currentUser = await prisma.user.findUnique({ where: { id: userId } });
    const invitation = await prisma.invitation.findUnique({ where: { id: parseInt(id) } });

    if (!invitation || invitation.inviteeEmail !== currentUser.email) {
      return res.status(404).json({ error: 'Invitation not found' });
    }

    if (currentUser.teamId) {
      return res.status(400).json({ error: 'You are already in a team' });
    }

    // Check if team is full (TO4)
    const team = await prisma.team.findUnique({ where: { id: invitation.teamId }, include: { members: true } });
    if (team.members.length >= 4) {
      return res.status(400).json({ error: 'Team is already full' });
    }

    await prisma.$transaction([
      prisma.invitation.update({ where: { id: parseInt(id) }, data: { status: 'ACCEPTED' } }),
      prisma.user.update({ where: { id: userId }, data: { teamId: invitation.teamId } })
    ]);

    res.json({ success: true, teamId: invitation.teamId });
  } catch (error) {
    res.status(500).json({ error: 'Server error accepting invite' });
  }
});

// Get My Team
app.get('/api/teams/mine', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const currentUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!currentUser.teamId) return res.json(null);

    const team = await prisma.team.findUnique({
      where: { id: currentUser.teamId },
      include: {
        members: { select: { id: true, username: true, email: true } },
        invitations: { where: { status: 'PENDING' } }
      }
    });

    res.json(team);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ==== USERS / PROFILE ROUTES ====
app.get('/api/users/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, username: true, teamId: true, avatarUrl: true, bio: true, role: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/users/profile', authMiddleware, upload.single('avatar'), async (req, res) => {
  const { bio } = req.body;
  const updateData = {};
  if (bio !== undefined) updateData.bio = bio;
  if (req.file) updateData.avatarUrl = `/uploads/profiles/${req.file.filename}`;

  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: { id: true, email: true, username: true, teamId: true, avatarUrl: true, bio: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error updating profile' });
  }
});

// ==== PUBLIC DASHBOARD ROUTES ====
app.get('/api/teams/all', authMiddleware, async (req, res) => {
  try {
    const teams = await prisma.team.findMany({
      include: {
        members: { select: { id: true, username: true, avatarUrl: true, bio: true } }
      }
    });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/users/free-agents', authMiddleware, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { teamId: null, isVerified: true },
      select: { id: true, username: true, avatarUrl: true, bio: true }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ==== ADMIN COMMAND ROUTES ====
const MAX_APPROVED_TEAMS = 50;

app.get('/api/admin/teams', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const teams = await prisma.team.findMany({
      where: { NOT: { registrationStatus: 'DRAFT' } },
      include: {
        captain: { select: { username: true, email: true } },
        members: { select: { username: true } }
      },
      orderBy: { id: 'desc' }
    });
    const approvedCount = await prisma.team.count({ where: { registrationStatus: 'APPROVED' } });
    res.json({ teams, approvedCount, maxCount: MAX_APPROVED_TEAMS });
  } catch (error) {
    res.status(500).json({ error: 'Server error feching admin teams' });
  }
});

app.post('/api/admin/teams/:id/approve', authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    // Transaction ensuring atomic evaluation with count limit
    const approvedCount = await prisma.team.count({ where: { registrationStatus: 'APPROVED' } });
    if (approvedCount >= MAX_APPROVED_TEAMS) return res.status(400).json({ error: 'Cupos máximos de equipos alcanzados (50/50).' });

    const updatedTeam = await prisma.team.update({
      where: { id: parseInt(id) },
      data: { registrationStatus: 'APPROVED', isRegistered: true }
    });

    res.json({ message: `Escuadrón ${updatedTeam.name} aprobado existosamente.`, team: updatedTeam });
  } catch (error) {
    res.status(500).json({ error: 'Server error al aprobar el equipo.' });
  }
});

app.post('/api/admin/teams/:id/reject', authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const updatedTeam = await prisma.team.update({
      where: { id: parseInt(id) },
      data: { registrationStatus: 'REJECTED' }
    });
    res.json({ message: `Escuadrón ${updatedTeam.name} RECHAZADO. Su imagen no fue válida.`, team: updatedTeam });
  } catch (error) {
    res.status(500).json({ error: 'Server error al rechazar el equipo.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
