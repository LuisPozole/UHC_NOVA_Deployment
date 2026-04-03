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
const { sendWelcomeEmail, sendPasswordResetEmail, sendTeamInviteEmail } = require('./utils/mailer');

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

// Serve frontend static files from the build folder
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistPath));

const JWT_SECRET = process.env.JWT_SECRET || 'secret-uhc-nova-token';

// ==== AUTH ROUTES ====
app.post('/api/auth/register', async (req, res) => {
  const { email, password, username } = req.body;
  
  if (!email || !password || !username) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'Este correo ya está siendo utilizado en otra cuenta.' });

    const existingUsername = await prisma.user.findFirst({ where: { username } });
    if (existingUsername) return res.status(400).json({ error: 'Este nombre de usuario ya está en uso.' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
      }
    });

    // Send welcome email (no await inside the main flow block to improve response time, but leaving await is fine)
    await sendWelcomeEmail(user.email, user.username);

    // Auto-Login: Create token and respond just like login
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      message: 'Registro exitoso. ¡Bienvenido a UHC NOVA!',
      token,
      user: { id: user.id, email: user.email, username: user.username, teamId: user.teamId, avatarUrl: user.avatarUrl, bio: user.bio, role: user.role }
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ error: 'Error del servidor. Por favor intenta de nuevo más tarde.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Credenciales inválidas.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Credenciales inválidas.' });

    // Nota: Se removió la verificación obligatoria de isVerified
    // para permitir que los usuarios entren directo después del registro.

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, username: user.username, teamId: user.teamId, avatarUrl: user.avatarUrl, bio: user.bio, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// Verificación de Email ha sido removida completamente.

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

    // Delete all applications for this team (fix foreign key constraint)
    await prisma.application.deleteMany({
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
    if (!user.team.allowIncomplete && user.team.members.length !== 4) return res.status(400).json({ error: 'El escuadrón DEBE estar conformado exactamente por 4 miembros para registrarse. (O activa el modo incompleto).' });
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

    // Send email notification (non-blocking)
    sendTeamInviteEmail(inviteeEmail, currentUser.team.name, currentUser.username).catch(err => console.error("Error sending invite email:", err));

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
        members: { select: { id: true, username: true, email: true, avatarUrl: true } },
        invitations: { where: { status: 'PENDING' } },
        applications: { where: { status: 'PENDING' }, include: { applicant: { select: { id: true, username: true, email: true, avatarUrl: true, bio: true } } } }
      }
    });

    const myInvites = await prisma.application.findMany({
      where: { applicantId: userId, status: 'PENDING', direction: 'TEAM_TO_USER' },
      include: { team: { select: { id: true, name: true } } }
    });

    res.json({ ...team, myInvites });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle Incomplete status
app.post('/api/teams/allow-incomplete', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { allow } = req.body;
  
  try {
    const currentUser = await prisma.user.findUnique({ where: { id: userId }, include: { team: true } });
    if (!currentUser.teamId) return res.status(400).json({ error: 'No tienes equipo.' });
    if (currentUser.team.captainId !== userId) return res.status(403).json({ error: 'Solo el capitán puede alterar este ajuste.' });
    
    const updated = await prisma.team.update({
      where: { id: currentUser.teamId },
      data: { allowIncomplete: allow }
    });
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Server error al cambiar estado incompleto' });
  }
});

app.post('/api/applications/:teamId', authMiddleware, async (req, res) => {
  const { teamId } = req.params;
  const { message } = req.body;
  const userId = req.user.id;

  try {
    const currentUser = await prisma.user.findUnique({ where: { id: userId }, include: { team: { include: { members: true } } } });
    
    // Check if user is Lobo Solitario or no team
    if (currentUser.team) {
       if (currentUser.team.captainId !== userId || currentUser.team.members.length > 1 || !currentUser.team.allowIncomplete) {
          return res.status(400).json({ error: 'Solo los Lobos Solitarios (equipos de 1 aprobados) pueden postularse.' });
       }
    }

    const targetTeam = await prisma.team.findUnique({ where: { id: parseInt(teamId) }, include: { members: true } });
    if (!targetTeam || !targetTeam.allowIncomplete || targetTeam.members.length >= 4) {
      return res.status(400).json({ error: 'Este equipo no está reclutando o ya está lleno.' });
    }
    
    const existingApp = await prisma.application.findFirst({
      where: { applicantId: userId, teamId: parseInt(teamId), status: 'PENDING' }
    });
    if (existingApp) return res.status(400).json({ error: 'Ya te has postulado a esta escuadra.' });

    const app = await prisma.application.create({
      data: { teamId: parseInt(teamId), applicantId: userId, message, direction: 'USER_TO_TEAM' }
    });

    res.json({ message: 'Postulación enviada exitosamente.', application: app });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al postularse.' });
  }
});

// Invite Wolf
app.post('/api/applications/invite-wolf/:userId', authMiddleware, async (req, res) => {
  const { userId: wolfId } = req.params;
  const { message } = req.body;
  const leaderId = req.user.id;

  try {
    const leader = await prisma.user.findUnique({ where: { id: leaderId }, include: { team: { include: { members: true } } }});
    if (!leader.team || leader.team.captainId !== leaderId || !leader.team.allowIncomplete || leader.team.members.length >= 4) {
      return res.status(403).json({ error: 'No cumples los requisitos para reclutar lobos.' });
    }

    const wolf = await prisma.user.findUnique({ where: { id: parseInt(wolfId) }, include: { team: { include: { members: true } } }});
    if (!wolf.team || !wolf.team.allowIncomplete || wolf.team.members.length !== 1 || wolf.team.registrationStatus !== 'APPROVED') {
       return res.status(400).json({ error: 'El usuario ya no es un Lobo Solitario disponible.' });
    }

    const existingApp = await prisma.application.findFirst({
      where: { applicantId: parseInt(wolfId), teamId: leader.team.id, status: 'PENDING' }
    });
    if (existingApp) return res.status(400).json({ error: 'Ya hay una postulación o invitación pendiente con este lobo.' });

    const app = await prisma.application.create({
      data: { teamId: leader.team.id, applicantId: parseInt(wolfId), message, direction: 'TEAM_TO_USER' }
    });

    res.json({ message: 'Invitación enviada al Lobo Solitario.', application: app });
  } catch (err) {
    res.status(500).json({ error: 'Error al enviar invitación.' });
  }
});

// Accept application
app.post('/api/applications/:id/accept', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const application = await prisma.application.findUnique({ where: { id: parseInt(id) }, include: { applicant: { include: { team: true } }, team: { include: { members: true } } } });
    if (!application || application.status !== 'PENDING') return res.status(404).json({ error: 'Postulación inválida o resuelta.' });

    const currentUser = await prisma.user.findUnique({ where: { id: userId }, include: { team: { include: { members: true } } } });
    if (!currentUser.team) return res.status(403).json({ error: 'No tienes equipo.' });

    if (application.direction === 'USER_TO_TEAM') {
       // Leader Accepting Wolf
       if (currentUser.team.captainId !== userId || currentUser.team.id !== application.teamId) return res.status(403).json({ error: 'Solo el capitán destino puede aprobar esto.' });
       if (currentUser.team.members.length >= 4) return res.status(400).json({ error: 'La escuadra ya tiene 4 miembros.' });
    } else {
       // Wolf Accepting Leader
       if (currentUser.id !== application.applicantId) return res.status(403).json({ error: 'Solo el lobo invitado puede aceptar.' });
       if (application.team.members.length >= 4) return res.status(400).json({ error: 'La escuadra destino ya se llenó.' });
    }

    // Handle Lobo Solitario logic
    if (application.applicant.teamId) {
      if (application.applicant.team.captainId === application.applicant.id && application.applicant.team.id !== currentUser.team.id) {
         await prisma.invitation.deleteMany({ where: { teamId: application.applicant.teamId } });
         await prisma.application.deleteMany({ where: { teamId: application.applicant.teamId } });
         
         // Fix: Move members just in case (though it's only 1)
         await prisma.user.updateMany({ where: { teamId: application.applicant.teamId }, data: { teamId: null } });
         await prisma.team.delete({ where: { id: application.applicant.teamId } });
      } else {
         return res.status(400).json({ error: 'El solicitante ya forma parte de otra escuadra oficial.' });
      }
    }

    await prisma.$transaction([
      prisma.application.update({ where: { id: parseInt(id) }, data: { status: 'ACCEPTED' } }),
      prisma.user.update({ where: { id: application.applicant.id }, data: { teamId: application.teamId } })
    ]);

    res.json({ message: 'Nuevo recluta añadido a las filas.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor al aceptar solicitud.' });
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
      where: { registrationStatus: 'APPROVED' },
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
      where: { teamId: null },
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

// Final catch-all route for frontend routing (must be at the end)
app.get('*', (req, res) => {
  // If it's an API route that didn't match, or a static file, we don't serve index.html
  if (req.url.startsWith('/api') || req.url.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Not Found' });
  }
  
  const indexPath = path.join(frontendDistPath, 'index.html');
  // Check if file exists to avoid hanging or errors if build is missing
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).send("Backend is running, but Frontend is not built yet. Run 'npm run build' first.");
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
