import SourceCard from "./SourceCard";

export default function MessageBubble({ message }) {
  if (message.role === "user") {
    return (
      <div className="msg msg--user">
        <p>{message.text}</p>
      </div>
    );
  }

  return (
    <div className={`msg msg--bot ${message.isError ? "msg--error" : ""}`}>
      <p className="msg__reply">{message.reply}</p>
      {message.sources?.length > 0 && (
        <div className="msg__sources">
          {message.sources.map((s, i) => (
            <SourceCard key={i} source={s} />
          ))}
        </div>
      )}
    </div>
  );
}