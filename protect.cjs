const crypto=require('node:crypto');
module.exports=function protect(html,template,password){
 if(!password)throw Error('Set BYT_PASSWORD to build the encrypted viewer');
 const salt=crypto.randomBytes(16),iv=crypto.randomBytes(12);
 const key=crypto.pbkdf2Sync(password,salt,600000,32,'sha256');
 const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 const data=Buffer.concat([cipher.update(html,'utf8'),cipher.final(),cipher.getAuthTag()]);
 return template.replace('__SALT__',salt.toString('base64')).replace('__IV__',iv.toString('base64')).replace('__DATA__',data.toString('base64'));
};