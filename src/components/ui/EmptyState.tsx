import { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="card p-12 flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-neutral-400" />
      </div>
      <p className="font-medium text-neutral-700">{title}</p>
      {description && <p className="text-sm text-neutral-400 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
