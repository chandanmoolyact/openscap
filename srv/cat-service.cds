using { cbt.cap as itschema} from  '../db/schema';
@odata service CatalogService @(requires: 'authenticated-user'){
  entity Books as projection on itschema.Books;

  entity Credentials @(restrict: [
    { grant: ['READ','WRITE'], to: 'admin' }
  ]) as projection on itschema.Credentials ;

  function logout() returns String;
} 
