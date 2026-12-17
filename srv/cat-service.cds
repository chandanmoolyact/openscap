using { cbt.cap as itschema} from  '../db/schema';
@odata service CatalogService {
  entity Books as projection on itschema.Books;
  entity Users as projection on itschema.Users;

  action forgotPassword(
    email : String
  ) returns String;

  action resetPassword(
    email       : String,
    code        : String,
    newPassword : String
  ) returns String;
  
  action register(
    firstName : String,
    lastName  : String,
    email     : String,
    username  : String,
    password  : String
  ) returns String;

  action login(
    username : String,
    password : String
  ) returns {
    token : String;
    user  : {
      username  : String;
      firstName : String;
      lastName  : String;
    };
  };
} 
