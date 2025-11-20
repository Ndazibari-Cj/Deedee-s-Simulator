// Compute GCD
function gcd(a, b) {
  while (b !== 0n) {
    let temp = a % b;
    a = b;
    b = temp;
  }
  return a;
}

// Extended Euclidean Algorithm - finds inverse (we d such that e*d ≡ 1 (mod phi))
function modInverse(e, phi) {
  let [old_r, r] = [e, phi]; // old_r = e, r = phi these track the remainders (like a, b in Euclid's algorithm)
  let [old_s, s] = [1n, 0n];// old_s = 1, s = 0 these track the coefficients so that old_s*e + old_t*phi = old_r
  let [old_t, t] = [0n, 1n]; // old_t = 0n, t = 1n complementary coefficients

  while (r !== 0n) {
    let q = old_r / r; // q = floor(old_r / r)
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
    [old_t, t] = [t, old_t - q * t];
  }

  // positive inverse in [0, phi-1]
  old_s = ((old_s % phi) + phi) % phi; 
  return old_s;
}

// Modular exponentiation "base ^ exponent % mod"
function modPow(base, exponent, mod) {
  let result = 1n;
  base = base % mod;

  while (exponent > 0n) {
    if (exponent % 2n === 1n)
      result = (result * base) % mod;

    exponent = exponent / 2n;
    base = (base * base) % mod;
  }

  return result;
}

// encoding two blocks
function text2number (text) {
  const codes = Array.from(text).map(ch => ch.charCodeAt(0));
  const blocks = [];
  for (let i = 0; i < codes.length; i += 2) {
    let a = BigInt(codes[i]);
    let b = BigInt(i + 1 < codes.length ? codes[i + 1] : 0);
    let block = (a << 8n) + b;
    blocks.push(block);
  }
  return blocks;
}

function number2text (numbers) {
  return numbers.map(num => {
    let a = Number(num >> 8n);
    let b = Number(num & 0xFFn);
    return b === 0
      ? String.fromCharCode(a)
      : String.fromCharCode(a, b);
  }).join('');
}

let n = 0n, phi = 0n, e = 0n, d = 0n; 

// Generate RSA Keys
function generateKeys() {
  try{
    let p = BigInt(document.getElementById("p").value);
    let q = BigInt(document.getElementById("q").value);

    if(p<=1n || q<=1n){
      alert("P and q have to be integers greater than 1");
      return;
    }

    n = p * q;
    phi = (p - 1n) * (q - 1n);

    // Choose the smallest common e value commonly used: 3, 5, 17, 257, 65537
    let candidates = [3n, 5n, 17n, 257n, 65537n];
    e = candidates.find(x => gcd(x, phi) === 1n);

    if (!e) {
      alert("could not find e from candidate list. Choose different p and q.");
      return;
    }

    d = modInverse(e, phi);

    document.getElementById("nVal").textContent = n.toString();
    document.getElementById("phiVal").textContent = phi.toString();
    document.getElementById("eVal").textContent = e.toString();
    document.getElementById("dVal").textContent = d.toString();

    if (n <= 65535n) {
      alert("warning: n is small, choose larger p and q for better security.");
    }

  }catch(err) {
    alert("Key generation error" + err)
  }

}  

// Encrypt
function encrypt() {
  if (!n || !e) return alert("Generate keys first.");
  let text = document.getElementById("message").value || "";
  let blocks = text2number(text);

  if (blocks.some(b => b >= n)) {
    return alert("Message too long for the current n. Choose larger p and q.");
  }
  let cipher = blocks.map(num => modPow(num, e, n));
  document.getElementById("cipherVal").textContent = cipher.join(', ');
} 

// Decrypt
function decrypt() {
  if (!n || !d) return alert("Generate keys first.");

  let text = document.getElementById("cipherVal").textContent.trim() || document.getElementById("cipher").value.trim();

  if (!text) return alert("No cipher text to decrypt.");

  let parts;
  try {
    parts = text.split(/[\s,]+/).map(x => BigInt(x));
  } catch {
    return alert("Invalid cipher text format.");
  }
  let plainBlocks = parts.map(num => modPow(num, d, n));

  let finalText = number2text(plainBlocks);

  document.getElementById("plainVal").textContent = finalText;
}
