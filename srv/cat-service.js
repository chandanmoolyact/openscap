import cds from '@sap/cds'

export class CatalogService extends cds.ApplicationService { init() {

  const { Books } = cds.entities('CatalogService')

  this.before (['CREATE', 'UPDATE'], Books, async (req) => {
    console.log('Before CREATE/UPDATE Books', req.data)
  })
  this.after ('READ', Books, async (books, req) => {
    console.log('After READ Books', books)
  })

  this.on('logout', (req) => {
      const user = req.user?.id || 'anonymous';
      const res = req._?.res;
      if (res) {
        res.set('WWW-Authenticate', 'Basic realm="Users"');
        return res.status(401).send(`Logged out ${user}. Refresh or close the tab to sign in again.`);
      }
      return `Logged out ${user}`;
  });

  return super.init()
}}
