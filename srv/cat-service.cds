@odata service CatalogService @(requires: 'authenticated-user'){
  entity Books { 
    key ID:Integer; title:String; author:String;
  }
} 
