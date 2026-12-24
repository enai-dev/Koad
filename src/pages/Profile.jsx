import { useState } from 'react'
import { useAuthContext } from '../context/AuthContext'
import { useProfile, useUpdateProfile, useUploadAvatar } from '../hooks/useProfile'

export default function Profile() {
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: profile, isLoading } = useProfile(userId)
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const [username, setUsername] = useState('')
  const [msg, setMsg] = useState('')

  if (isLoading) return <div className="p-6">Cargando...</div>
  if (!profile) return <div className="p-6">No se encontró el perfil</div>

  async function handleSave() {
    setMsg('')
    try {
      await updateProfile.mutateAsync({ userId, updates: { username } })
      setMsg('Guardado ✅')
    } catch (e) {
      setMsg('Error: ' + e.message)
    }
  }

  async function handleAvatar(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadAvatar.mutateAsync({ userId, file })
      setMsg('Avatar actualizado ✅')
    } catch (e) {
      setMsg('Error: ' + e.message)
    }
  }

  return (
    <div className="p-6 max-w-md mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Perfil</h1>
      <div className="flex items-center gap-4">
        {profile.avatar_url ? (
          <img src={profile.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-xl">
            {profile.username?.[0]?.toUpperCase()}
          </div>
        )}
        <label className="text-sm px-3 py-2 rounded-lg border border-neutral-700 cursor-pointer">
          Cambiar avatar
          <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
        </label>
      </div>
      <div>
        <label className="text-sm text-neutral-400">Nombre de usuario</label>
        <input
          defaultValue={profile.username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full mt-1 px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800"
        />
      </div>
      <button
        onClick={handleSave}
        className="w-full px-4 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-semibold"
      >
        Guardar
      </button>
      {msg && <p className="text-sm text-neutral-400">{msg}</p>}
    </div>
  )
}