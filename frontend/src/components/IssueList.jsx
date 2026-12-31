export default function IssueList({ issues, columns, picked, toggle }) {
  return (
    <div className="scroll"><table>
      <thead><tr><th>Select</th><th>Row</th><th>Column</th><th>Issue</th><th>Suggestion</th></tr></thead>
      <tbody>{issues.map(x => {
        const dup = x.col < 0;
        const can = dup || x.newValue !== null;
        return (
          <tr key={x.id}>
            <td><input type="checkbox" checked={picked.has(x.id)} onChange={() => toggle(x.id)} /></td>
            <td>{x.row + 2}</td><td>{dup ? 'Whole row' : columns[x.col]}</td><td>{x.type}</td>
            <td>{dup ? 'Remove row' : can ? `"${x.oldValue}" → "${x.newValue}"` : 'Check manually'}</td>
          </tr>);
      })}</tbody>
    </table></div>
  );
}
