export default function AdminWhatsAppSettings() {
  return (
    <div className="card">
      <h1>Configurações WhatsApp</h1>
      <input placeholder="phone_number_id" />
      <input placeholder="access_token" />
      <input placeholder="verify_token" />
      <button className="btn">Salvar</button>
    </div>
  );
}
