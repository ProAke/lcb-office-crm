export type NewMember = {name:string; lastname:string; phone:string; address:string};
/** Only fields confirmed in the legacy Office source; LINE identity is never entered by hand. */
export function validateNewMember(input:NewMember): NewMember | null {
 const name=input.name.trim(), lastname=input.lastname.trim(), phone=input.phone.trim().replace(/[\s()-]/g,''), address=input.address.trim();
 if (!name || name.length>100 || lastname.length>100 || !/^0\d{8,9}$/.test(phone) || address.length>1000) return null;
 return {name,lastname,phone,address};
}
