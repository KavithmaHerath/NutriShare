
const dashboardPaths = {
  donor: '/dashboard/donor',
  charity: '/dashboard/charity',
  volunteer: '/dashboard/volunteer',
  community_member: '/dashboard/community',
  admin: '/dashboard/admin',
}

export const getDashboardPath = (role) => {
  return dashboardPaths[role] || '/'
}

export default dashboardPaths
