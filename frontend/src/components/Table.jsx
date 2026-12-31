export default function Table({ columns, rows }) {
  return (
    <div className="scroll"><table>
      <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.slice(0, 20).map((r, i) =>
        <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
