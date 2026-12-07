import { Toaster as Sonner } from 'sonner';
import { useTheme } from '@/components/theme-provider';

type ToasterProps = React.ComponentProps<typeof Sonner>;

/**
 * Notices follow the app's own theme setting (light, dark or system),
 * framed in ink like every other object. Only errors take a colour: misprint red.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      // Clear the 64px series band so notices never cover the account menu.
      offset={80}
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:rounded-lg group-[.toaster]:border group-[.toaster]:border-foreground/80 group-[.toaster]:bg-card group-[.toaster]:text-foreground group-[.toaster]:font-sans group-[.toaster]:text-body group-[.toaster]:shadow-md',
          title: 'group-[.toast]:font-semibold',
          description: 'group-[.toast]:text-muted-foreground group-[.toast]:text-meta',
          error: '[&_[data-icon]]:text-destructive [&_[data-title]]:text-destructive',
          actionButton:
            'group-[.toast]:!rounded-lg group-[.toast]:!bg-primary group-[.toast]:!text-primary-foreground group-[.toast]:!font-medium',
          cancelButton:
            'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
