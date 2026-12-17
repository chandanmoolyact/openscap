using {cuid} from '@sap/cds/common';
namespace cbt.cap;
entity Books { 
    key ID:Integer; title:String; author:String;
  }


entity Users :cuid{
  key username : String(100);
  firstName    : String(100);
  lastName     : String(100);
  email        : String(150);
  password     : String(255);
  role         : String(50) default 'associate';
  resetCode        : String(10); // Stores the 6-digit OTP
  resetCodeExpires : Timestamp;  // Expiration time
}