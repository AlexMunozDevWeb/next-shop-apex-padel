'use client'

import { useState } from 'react'
import { IoAlertCircleOutline } from 'react-icons/io5'
import { useUserController } from '@/modules/user/controller/clientUserController'
import { User } from '@/modules/user/domain'

interface Props {
  users: User[]
}

export const UsersTable = ({ users }: Props) => {
  const { changeUserRole } = useUserController()
  const [error, setError] = useState('')
  const [pendingId, setPendingId] = useState<string | null>(null)

  if (users.length === 0) {
    return <p className="card-muted text-on-surface-variant p-10 text-center text-sm">No hay usuarios registrados.</p>
  }

  return (
    <div className="space-y-4">
      {error && (
        <p
          role="alert"
          className="alert-danger"
        >
          <IoAlertCircleOutline
            className="h-4 w-4 flex-shrink-0"
            aria-hidden="true"
          />
          {error}
        </p>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <caption className="sr-only">Usuarios registrados</caption>
            <thead>
              <tr>
                <th scope="col">Email</th>
                <th scope="col">Nombre</th>
                <th scope="col">Rol</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="font-medium">{user.email}</td>
                  <td className="font-bold">{user.name}</td>
                  <td>
                    <select
                      value={user.role}
                      disabled={pendingId === user.id}
                      aria-label={`Rol de ${user.name}`}
                      onChange={async (e) => {
                        setError('')
                        setPendingId(user.id)
                        const result = await changeUserRole(user.id, e.target.value)
                        setPendingId(null)
                        if (!result.ok) setError(result.message)
                      }}
                      className="field-input min-h-10 w-auto py-1.5"
                    >
                      <option value="admin">Administrador</option>
                      <option value="user">Cliente</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
