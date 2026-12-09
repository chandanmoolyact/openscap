using {cuid} from '@sap/cds/common';
namespace cbt.cap;
entity Books { 
    key ID:Integer; title:String; author:String;
  }

entity Credentials:cuid{
  userId:String(30);
  userName:String(25);
  passWord:String(50);
}