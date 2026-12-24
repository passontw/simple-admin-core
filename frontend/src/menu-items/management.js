import PeopleIcon from '@mui/icons-material/People';
import GroupIcon from '@mui/icons-material/Group';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';

const management = {
  id: 'management',
  title: '內部管理',
  type: 'group',
  children: [
    {
      id: 'employee',
      title: '員工管理',
      type: 'collapse',
      icon: PeopleIcon,
      children: [
        {
          id: 'employee-list',
          title: '員工列表',
          type: 'item',
          url: '/management/employees',
          breadcrumbs: false,
        },
        {
          id: 'employee-add',
          title: '新增員工',
          type: 'item',
          url: '/management/employees/new',
          breadcrumbs: false,
        },
      ],
    },
    {
      id: 'role',
      title: '角色管理',
      type: 'collapse',
      icon: ManageAccountsIcon,
      children: [
        {
          id: 'role-list',
          title: '角色列表',
          type: 'item',
          url: '/management/roles',
          breadcrumbs: false,
        },
        {
          id: 'role-add',
          title: '新增角色',
          type: 'item',
          url: '/management/roles/new',
          breadcrumbs: false,
        },
      ],
    },
  ],
};

export default management;
