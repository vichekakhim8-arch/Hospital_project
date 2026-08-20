import layout from './layout'
import common from './common'
import publicSite from './public'
import publicViews from './publicViews'
import publicComponents from './publicComponents'
import auth from './auth'
import admin from './admin'
import doctor from './doctor'
import nurse from './nurse'
import pharmacy from './pharmacy'
import patient from './patient'
import laboratory from './laboratory'
import billing from './billing'
import receptionist from './receptionist'
import reports from './reports'
import superAdmin from './superAdmin'

export default {
  ...layout,
  ...common,
  ...publicSite,
  ...publicViews,
  ...publicComponents,
  ...auth,
  ...admin,
  ...doctor,
  ...nurse,
  ...pharmacy,
  ...patient,
  ...laboratory,
  ...billing,
  ...receptionist,
  ...reports,
  ...superAdmin,
}