import { ROLES } from '../constants/authConstants';

const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Quản trị viên',
  [ROLES.USER]: 'Người dùng',
};

const formatRole = (role) => ROLE_LABELS[role] || role || 'Người dùng';

export default formatRole;
