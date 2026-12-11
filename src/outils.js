// Petites fonctions utiles partout
export async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); }
  catch {
    const t = document.createElement('textarea'); t.value = texte; document.body.appendChild(t); t.select();
    document.execCommand('copy'); t.remove();
  }
}
export function telecharger(nom, contenu, type = 'text/csv;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
