import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/lib/theme";

type ToasterProps = React.ComponentProps<typeof Sonner>;

/** Theme-aware toasts: glass card, coloured accent edge for success / error / warning. */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme();
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      closeButton
      toastOptions={{
        duration: 5000,
        classNames: {
          toast:
            "group toast !rounded-2xl !border !border-border !bg-card !p-4 !text-foreground !shadow-lift !font-sans",
          title: "!font-semibold",
          description: "!text-muted-foreground",
          success: "!border-s-4 !border-s-[var(--mint)]",
          error: "!border-s-4 !border-s-[var(--destructive)]",
          warning: "!border-s-4 !border-s-[var(--sun)]",
          info: "!border-s-4 !border-s-[var(--teal)]",
          actionButton: "!bg-primary !text-primary-foreground !rounded-full",
          cancelButton: "!bg-muted !text-muted-foreground !rounded-full",
          closeButton: "!border-border !bg-card !text-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
