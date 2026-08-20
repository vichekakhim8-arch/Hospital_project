import api from './api'

/**
 * Role-aware user management.
 * The backend exposes the same controller under two prefixes:
 *   - /admin/users       (normal admins)
 *   - /super-admin/users (super admins)
 */
const usersPath = (role) => (role === 'super-admin' ? '/super-admin/users' : '/admin/users')

export const getUsers = async (role, params = {}) => {
  return api.get(usersPath(role), { params })
}

export const getUser = async (role, id) => {
  return api.get(`${usersPath(role)}/${id}`)
}

export const createUser = async (role, payload) => {
  return api.post(usersPath(role), payload)
}

export const updateUser = async (role, id, payload) => {
  return api.put(`${usersPath(role)}/${id}`, payload)
}

export const deleteUser = async (role, id) => {
  return api.delete(`${usersPath(role)}/${id}`)
}

export {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
} from './roleService'

export {
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
} from './permissionService'

export {
  getSettings,
  updateSettings,
} from './settingsService'

export {
  getQueueSettings,
  updateQueueSettings,
} from './queueService'

export default {
  usersPath,
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
}