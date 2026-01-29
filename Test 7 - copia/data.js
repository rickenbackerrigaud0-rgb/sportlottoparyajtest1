



// Chargement / sauvegarde des utilisateurs
function loadUsers() {
  const data = localStorage.getItem("users");
  if (data) return JSON.parse(data);
  return {
    CA01: { password: "402030", role: "CA01", name: "Caja Principal", canCreateAccounts: true },
    CA02: { password: "616318", role: "CA02", name: "Cuenta Eliminacion" },
    MASTER: { password: "123456789", role: "MASTER", name: "Cuenta Inversion" }
  };
}


function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Chargement / sauvegarde des comptes
function loadAccounts() {
  const data = localStorage.getItem("accounts");
  if (data) return JSON.parse(data);
  return { CA01: [], CA02: [], MASTER: [] };
}

function saveAccounts(accounts) {
  localStorage.setItem("accounts", JSON.stringify(accounts));
}





// Charger au démarrage
let users = loadUsers();
let accounts = loadAccounts();


// Chargement / sauvegarde des utilisateurs (modifye)

//function loadUsers() {
  //const data = localStorage.getItem("users");
  //if (data) return JSON.parse(data);
  //return {
    //CA01: { password: "402030", role: "CA01", name: "Caja Principal", canCreateAccounts: true },
   // CA02: { password: "616318", role: "CA02", name: "Cuenta Eliminacion" },
    //MASTER: { password: "123456789", role: "MASTER", name: "Cuenta Inversion" }
  //};
//}

//function saveUsers(users) {
  //localStorage.setItem("users", JSON.stringify(users));
//}





// Chargement/sauvegarde des comptes depuis localStorage (modifye)
//function loadAccounts() {
 // const data = localStorage.getItem("accounts");
  //if (data) return JSON.parse(data);
  //return { CA01: [], CA02: [], MASTER: [] }; // comptes créés dynamiquement seront ajoutés ici
//}

//function saveAccounts(accounts) {
 // localStorage.setItem("accounts", JSON.stringify(accounts));
//}

//let accounts = loadAccounts();





// Charger au démarrage (modifye)
//let users = loadUsers();
