interface Props {
  title: string;
  desc?: string;
}

export function PageHead({ title, desc }: Props) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {desc && <p>{desc}</p>}
    </div>
  );
}
