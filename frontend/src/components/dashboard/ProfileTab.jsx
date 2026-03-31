import { useState, useRef } from 'react';
import { Camera, Save, Loader2 } from 'lucide-react';
import { sileo } from 'sileo';
import ProfileCard from '@/components/ProfileCard';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '@/utils/cropImage';

export default function ProfileTab({ user, onProfileUpdated }) {
  const [bio, setBio] = useState(user?.bio || '');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatarUrl ? `http://localhost:5000${user.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'U'}`);
  const [saving, setSaving] = useState(false);
  
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const fileRef = useRef(null);

  const token = localStorage.getItem('token');

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setImageSrc(URL.createObjectURL(f));
      setCropModalOpen(true);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const finalizeCrop = async () => {
    try {
      const croppedResponse = await getCroppedImg(imageSrc, croppedAreaPixels);
      setFile(croppedResponse.file);
      setPreview(croppedResponse.url);
      setCropModalOpen(false);
    } catch (e) {
      sileo.error("Fallo al procesar el fotograma bihométrico.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const formData = new FormData();
    if (file) formData.append('avatar', file);
    formData.append('bio', bio);

    try {
      const res = await fetch('http://localhost:5000/api/users/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al actualizar');
      
      sileo.success('Expediente actualizado correctamente.');
      onProfileUpdated(data); // Sends fresh user data to parent Dashboard state
    } catch (err) {
      sileo.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto py-8">
      
      <div className="glass-panel p-8 md:p-12 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <h1 className="text-3xl font-black italic uppercase text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 mb-8 text-center relative z-10 w-full mb-12">
          Gestión del Expediente
        </h1>

        <div className="flex flex-col lg:flex-row gap-12 relative z-10 w-full items-center lg:items-start justify-center">
          
          {/* Left Panel: ProfileCard Preview */}
          <div className="flex flex-col items-center">
            <h3 className="text-gray-500 font-mono text-xs uppercase tracking-widest mb-4">Módulo de Visualización</h3>
            
            <ProfileCard
              name={user?.username || 'Recluta'}
              title={user?.teamId ? 'Escuadrón Asignado' : 'Agente Libre'}
              handle={`@${(user?.username || 'Tú').toLowerCase().replace(/\s/g, '')}`}
              status={user?.role === 'ADMIN' ? 'COMANDANTE' : 'OPERADOR'}
              contactText="Identificación Cifrada"
              avatarUrl={preview}
              showUserInfo={true}
              bio={bio}
              teamName={user?.team?.name || (user?.teamId ? 'Escuadrón Oficial' : null)}
              enableTilt={true}
              enableMobileTilt={true}
              behindGlowColor="rgba(168, 85, 247, 0.4)"
              innerGradient="linear-gradient(145deg,#60496e8c 0%,#71C4FF44 100%)"
              behindGlowEnabled={true}
            />

            <input 
              type="file" 
              ref={fileRef} 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange}
            />
            <button 
              type="button" 
              onClick={() => fileRef.current?.click()}
              className="mt-6 px-6 py-2 border border-purple-500/50 hover:bg-purple-500/10 rounded-full text-purple-400 font-bold uppercase text-xs tracking-widest transition flex items-center gap-2"
            >
              <Camera className="w-4 h-4" /> Modificar Avatar
            </button>
          </div>

          {/* Right Panel: Data Editor */}
          <form onSubmit={handleSave} className="flex-1 w-full max-w-lg lg:mt-10">
            {/* Username Static display */}
            <div className="w-full mb-6">
              <label className="text-xs uppercase text-gray-500 tracking-[0.2em] font-bold mb-2 block">Nombre de Operador</label>
              <div className="bg-gray-900/50 border border-gray-800 text-gray-400 px-4 py-3 rounded-xl cursor-not-allowed font-mono">
                {user?.username}
              </div>
              <p className="text-[10px] text-gray-600 mt-2 italic">La identidad central no puede ser modificada tras el registro militar inicial.</p>
            </div>

            {/* Bio Input */}
            <div className="w-full mb-8">
              <label className="text-xs uppercase text-purple-400 tracking-[0.2em] font-bold mb-2 block">Bíografía o Frase Insignia</label>
              <textarea 
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Escribe tu lema de combate personal..."
                rows={4}
                maxLength={120}
                className="w-full bg-gray-900 border border-gray-700/50 focus:border-purple-500 rounded-xl p-4 text-white resize-none transition-colors shadow-inner focus:outline-none focus:shadow-[0_0_15px_rgba(168,85,247,0.1)]"
              />
              <p className="text-[10px] text-gray-500 text-right mt-1 font-mono">{bio.length}/120 Caracteres MÁX</p>
            </div>

            <button 
              type="submit" 
              disabled={saving}
              className="w-full px-12 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl text-white font-bold tracking-[0.2em] uppercase transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Sincronizar Cambios</>}
            </button>
          </form>

        </div>
      </div>

      {cropModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-xl h-96 bg-gray-900 rounded-xl overflow-hidden border border-purple-500/30">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={(croppedArea, croppedAreaPixels) => setCroppedAreaPixels(croppedAreaPixels)}
              onZoomChange={setZoom}
            />
          </div>
          <div className="mt-6 flex gap-4">
            <button 
              onClick={() => setCropModalOpen(false)}
              className="px-6 py-3 rounded-full border border-gray-600 text-gray-300 font-bold uppercase tracking-widest text-xs hover:bg-gray-800 transition"
            >
              Cancelar
            </button>
            <button 
              onClick={finalizeCrop}
              className="px-6 py-3 border border-purple-500 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(147,51,234,0.3)] transition"
            >
              Encuadrar y Aceptar
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
