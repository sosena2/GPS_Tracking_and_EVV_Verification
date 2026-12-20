import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Spinner from '../components/ui/Spinner'

export default function DemoExperience() {
  const { enterDemo } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    enterDemo('admin')
    navigate('/admin/dashboard', { replace: true })
  }, [enterDemo, navigate])

  return (
    <div className="flex h-screen items-center justify-center bg-gray-950">
      <Spinner size="lg" />
    </div>
  )
}
