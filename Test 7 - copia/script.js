// LOGIN

function login() {
  let acc = document.getElementById("account").value.trim();
  const pass = document.getElementById("password").value.trim();

  acc = acc.toUpperCase(); // 🔥 conversion automatique

  users = loadUsers();

  if (users[acc] && users[acc].password === pass) {
    localStorage.setItem("user", acc);
    localStorage.setItem("role", users[acc].role);
    window.location.href = "dashboard.html";
  } else {
    alert("Accès refusé");
  }
}




function viewAllHistory() {
  const tbody = document.getElementById("rows");
  tbody.innerHTML = "";

  Object.keys(accounts).forEach(acc => {
    accounts[acc].forEach(t => {
      tbody.innerHTML += `
        <tr>
          <td>${t.date}</td>
          <td>${acc}</td>
          <td>${t.note}</td>
          <td style="color:${t.amount<0?'red':'green'}">
            ${t.amount.toLocaleString()}
          </td>
        </tr>`;
    });
  });
}



// DASHBOARD
function loadDashboard() {
  const user = localStorage.getItem("user");
  const role = localStorage.getItem("role");
  document.getElementById("title").innerText = user + " - " + users[user].name;
  document.getElementById("resetBtn").style.display =
  (role==="CA01") ? "block" : "none";


  // Afficher bouton création seulement pour CA01
  document.getElementById("createBtn").style.display = (role==="CA01") ? "block" : "none";

  if (role === "CA01" || role === "MASTER") {
  document.getElementById("allHistoryBtn").style.display = "block";
}

if (role === "CA01") {
  document.getElementById("exportDayBtn").style.display = "block";
}

if (role === "CA01") {
  document.getElementById("exportDayBtn").style.display = "block";
}

if (role === "CA01" || role === "MASTER") {
  const sel = document.getElementById("accountSelect");
  sel.style.display = "block";
  sel.innerHTML = `<option value="">-- Choisir un compte --</option>`;

  Object.keys(accounts).forEach(acc => {
    sel.innerHTML += `<option value="${acc}">${acc}</option>`;
  });
}

  if (role === "CA02") {
    // CA02 n'a pas de solde, juste le total reçu
    renderTableCA02();
  } else {
    renderTable(accounts[user]);
  }
}

function decryptData(cipher, key) {
  const text = atob(cipher);
  let result = "";

  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(
      text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }

  return JSON.parse(result);
}

function encryptData(data, key) {
  const text = JSON.stringify(data);
  let result = "";

  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(
      text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }

  return btoa(result); // Encodage Base64
}



function exportToday() {
  const role = localStorage.getItem("role");
  if (role !== "CA01") {
    alert("Accès refusé");
    return;
  }

  const secret = prompt("Entrez la clé secrète pour chiffrer le fichier :");
  if (!secret || secret.length < 4) {
    alert("Clé trop courte");
    return;
  }

  const today = new Date().toISOString().slice(0,10);
  const result = {};

  Object.keys(accounts).forEach(acc => {
    const txs = accounts[acc].filter(t => t.date === today);
    if (txs.length) result[acc] = txs;
  });

  if (Object.keys(result).length === 0) {
    alert("Aucune transaction aujourd'hui");
    return;
  }

  const encrypted = encryptData(result, secret);

  const blob = new Blob([encrypted], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `transactions_${today}.secure`;
  a.click();
}



function renderTable(transactions) {
  let balance = 0;
  const tbody = document.getElementById("rows");
  tbody.innerHTML = "";

  transactions.forEach(t => {
    balance += t.amount;
    tbody.innerHTML += `<tr>
      <td>${t.date}</td>
      <td>${t.note}</td>
      <td style="color:${t.amount<0?'red':'green'}">${t.amount.toLocaleString()}</td>
      <td>${balance.toLocaleString()}</td>
    </tr>`;
  });
}

function renderTableCA02() {
  let total = 0;
  const tbody = document.getElementById("rows");
  tbody.innerHTML = "";

  Object.keys(accounts).forEach(acc => {
    if (acc !== "CA02") {
      accounts[acc].forEach(t => {
        if (t.amount < 0) {
          total += -t.amount;
          tbody.innerHTML += `<tr>
            <td>${t.date}</td>
            <td>${t.note}</td>
            <td style="color:red">${(-t.amount).toLocaleString()}</td>
            <td>${total.toLocaleString()}</td>
          </tr>`;
        }
      });
    }
  });
}

function filterTransactions() {
  const from = document.getElementById("from").value;
  const to = document.getElementById("to").value;
  const user = localStorage.getItem("user");
  const role = localStorage.getItem("role");

  let txs;
  if (role === "CA02") {
    // CA02 filtre total reçu
    txs = [];
    Object.keys(accounts).forEach(acc => {
      if (acc !== "CA02") {
        accounts[acc].forEach(t => {
          if (t.amount < 0 && (!from || t.date >= from) && (!to || t.date <= to)) {
            txs.push({ ...t, amount: -t.amount });
          }
        });
      }
    });
    renderTable(txs);
  } else {
    txs = accounts[user].filter(t => (!from || t.date >= from) && (!to || t.date <= to));
    renderTable(txs);
  }
}

function goTransaction() {
  window.location.href = "transaction.html";
}

function filterByAccount() {
  const acc = document.getElementById("accountSelect").value;
  if (!acc) return;

  renderTable(accounts[acc]);
}


// CREER COMPTE (CA01)
function createAccount() {
  const admin = localStorage.getItem("user");
  if (users[admin].role !== "CA01") {
    alert("Seul CA01 peut créer de nouveaux comptes");
    return;
  }

  const newAcc = prompt("Nom du nouveau compte (ex: FI99)");
  const pwd = prompt("Mot de passe pour ce compte");

  if (!newAcc || !pwd) { alert("Nom ou mot de passe manquant"); return; }
  if (users[newAcc]) { alert("Compte déjà existant"); return; }

  users[newAcc] = { password: pwd, role: "CAISSE", name: newAcc, parent: "CA01" };
  accounts[newAcc] = [];

  // Sauvegarde dans LocalStorage
  saveAccounts(accounts);
  saveUsers(users);

  alert("Compte " + newAcc + " créé !");
}


// TRANSACTION
function setupTransaction() {
  const user = localStorage.getItem("user");
  document.getElementById("source").value = user;

  const dest = document.getElementById("destination");
  dest.innerHTML = "";

  if (user === "CA01") {
    Object.keys(users).forEach(a => {
      if (a !== "CA01" && (a === "CA02" || a === "MASTER" || users[a].parent === "CA01")) {
        dest.innerHTML += `<option value="${a}">${a}</option>`;
      }
    });
  } else if (user === "CA02") {
    ["CA01","MASTER"].forEach(a => dest.innerHTML += `<option value="${a}">${a}</option>`);
  } else if (user === "MASTER") {
    dest.innerHTML = `<option value="CA01">CA01</option>`;
  }
}

function registrar() {
  const from = localStorage.getItem("user");
  const to = document.getElementById("destination").value;
  const op = document.querySelector('input[name="op"]:checked').value;
  const amount = Number(document.getElementById("amount").value);
  const note = document.getElementById("note").value;
  const today = new Date().toISOString().slice(0,10);

  if (amount <= 0) { alert("Montant invalide"); return; }

  // CA02 ne peut que recevoir / éliminer
  if (from === "CA02") {
    if (note === "") { alert("Explication obligatoire pour CA02"); return; }
    const signedAmount = -amount;
    accounts[to].push({ date: today, note: note, amount: signedAmount });
    saveAccounts(accounts);
    alert("Transaction enregistrée par CA02 !");
    window.location.href = "dashboard.html";
    return;

    printTransaction(from, to, amount, note, op);
    localStorage.setItem("lastTransaction", JSON.stringify({
  from, to, amount, note, op,
  date: new Date().toLocaleString()
}));

document.getElementById("printBtn").style.display = "block";
localStorage.setItem("lastTransaction", JSON.stringify({
  from, to, amount, note, op,
  date: new Date().toLocaleString()
}));

document.getElementById("printBtn").style.display = "block";


  }





function printLastTransaction() {
  const t = JSON.parse(localStorage.getItem("lastTransaction"));
  if (!t) return alert("Aucune transaction à imprimer");

  const action = t.op === "IN" ? "a reçu" : "a envoyé";

  const html = `
    <h2>Reçu de transaction</h2>
    <p><strong>${t.from}</strong> ${action}
    <strong>${t.amount.toLocaleString()}</strong>
    ${t.op === "IN" ? "de" : "à"}
    <strong>${t.to}</strong></p>
    <p>Motif : ${t.note || "N/A"}</p>
    <p>Date : ${t.date}</p>
  `;

  const w = window.open("", "", "width=500,height=400");
  w.document.write(html);
  w.document.close();
  w.print(); // 👉 Chrome ouvre le choix imprimante
}



function printTransaction(from, to, amount, note, op) {
  const action = op === "IN" ? "a reçu" : "a envoyé";

  const text = `
  <h2>Reçu de transaction</h2>
  <p><strong>${from}</strong> ${action}
  <strong>${amount.toLocaleString()}</strong>
  ${op === "IN" ? "de" : "à"}
  <strong>${to}</strong></p>
  <p>Motif : ${note || "N/A"}</p>
  <p>Date : ${new Date().toLocaleString()}</p>
  `;

  const w = window.open("", "", "width=400,height=400");
  w.document.write(text);
  w.document.close();
  w.print();
}

  // MASTER peut ajouter investissement
 if (from === "MASTER") {
    if (op==="IN") {
        // Ajouter investissement sur le compte MASTER
        accounts["MASTER"].push({ 
            date: today, 
            note: note || "INVESTISSEMENT", 
            amount: amount 
        });
        saveAccounts(accounts);
        alert("Investissement ajouté sur le compte MASTER !");
        window.location.href = "dashboard.html";
        return;
    }

    // Si transfert
    if (to !== "CA01") { 
        alert("MASTER ne peut envoyer qu'à CA01"); 
        return; 
    }
}


  // CA01 règles
  if (from === "CA01") {
    if (to !== "CA02" && to !== "MASTER" && users[to].parent !== "CA01") {
      alert("CA01 ne peut envoyer qu'à CA02, MASTER ou ses propres comptes créés");
      return;
    }
  }

  const signedAmount = (op==="IN") ? amount : -amount;

  if (!accounts[from]) accounts[from] = [];
  accounts[from].push({ date: today, note: note || (op==="IN"?"RECIBU":"ENVOYÉ"), amount: -signedAmount });

  if (!accounts[to]) accounts[to] = [];
  accounts[to].push({ date: today, note: note || (op==="IN"?"RECIBU":"ENVOYÉ"), amount: signedAmount });

  saveAccounts(accounts);
  alert("Transaction enregistrée !");
  window.location.href = "dashboard.html";
}




function goBack() {
  window.history.back();
}


















function resetPassword() {
  const admin = localStorage.getItem("user");
  if (users[admin].role !== "CA01") {
    alert("Accès refusé");
    return;
  }

  // Liste des comptes créés par CA01
  const accountsList = Object.keys(users).filter(u => users[u].parent === "CA01");

  if (accountsList.length === 0) {
    alert("Aucun compte à réinitialiser");
    return;
  }

  const target = prompt(
    "Compte à réinitialiser:\n" + accountsList.join(", ")
  );

  if (!users[target] || users[target].parent !== "CA01") {
    alert("Compte invalide");
    return;
  }

  const newPass = prompt("Nouveau mot de passe pour " + target);
  if (!newPass) {
    alert("Mot de passe annulé");
    return;
  }

  users[target].password = newPass;
  alert("Mot de passe réinitialisé pour " + target);
}










function logout() {
  if (!confirm("Voulez-vous vraiment vous déconnecter ?")) return;

  localStorage.removeItem("user");
  localStorage.removeItem("role");

  window.location.href = "index.html";
}











function checkAuth() {
  const user = localStorage.getItem("user");
  if (!user) {
    alert("Session expirée. Veuillez vous reconnecter.");
    window.location.href = "index.html";
  }
}
