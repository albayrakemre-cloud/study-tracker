export default function ErrorMessage({ error }) {
  if (!error) return null;

  return (
    <div className="error" role="alert">
      <p>{error.message}</p>
      {error.details?.map((detail) => (
        <p key={detail.field}>{detail.message}</p>
      ))}
    </div>
  );
}