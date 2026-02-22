export default function AdminLogin() {
  return (
    <div className="card">
      <h1>Admin Login</h1>
      <p>TODO: Integrar NextAuth com JWT/session e RBAC.</p>
      <input placeholder="email" />
      <input placeholder="senha" type="password" />
      <button className="btn">Entrar</button>
    </div>
  );
}
