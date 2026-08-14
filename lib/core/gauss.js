/**
 * Eliminação de Gauss com pivoteamento parcial.
 *
 * Resolve M·X = B in-place. Cada linha de M traz o sistema nas colunas [0, n)
 * e os termos independentes em [n, n+rhs). A solução sai nessas mesmas
 * colunas do fim.
 *
 * O pivoteamento é obrigatório aqui. O bloco inferior-direito do sistema do
 * TPS é zero, então sem troca de linhas a eliminação acha pivô nulo assim que
 * chega nas linhas do polinômio.
 */

export function gaussSolveInPlace(M, n, rhs) {
  const total = n + rhs;

  for (let col = 0; col < n; col++) {
    let piv = col;
    let best = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > best) {
        best = v;
        piv = r;
      }
    }
    if (best === 0) throw new Error(`sistema singular na coluna ${col}`);
    if (piv !== col) {
      const tmp = M[col];
      M[col] = M[piv];
      M[piv] = tmp;
    }

    const prow = M[col];
    const pval = prow[col];
    for (let r = col + 1; r < n; r++) {
      const row = M[r];
      const f = row[col] / pval;
      if (f === 0) continue;
      for (let c = col; c < total; c++) row[c] -= f * prow[c];
    }
  }

  for (let col = n - 1; col >= 0; col--) {
    const row = M[col];
    const pval = row[col];
    for (let k = 0; k < rhs; k++) {
      let sum = row[n + k];
      for (let c = col + 1; c < n; c++) sum -= row[c] * M[c][n + k];
      row[n + k] = sum / pval;
    }
  }
}
