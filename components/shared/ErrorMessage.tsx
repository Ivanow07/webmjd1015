import { AlertCircle } from "lucide-react";

export function ErrorMessage() {
  return (
    <div className="flex min-h-[400px] items-center justify-center px-4">
      <div className="text-center space-y-4 max-w-md">
        <div className="flex justify-center">
          <div className="rounded-full bg-destructive/10 p-3">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="font-serif text-2xl font-bold">
            Технически проблем
          </h2>
          <p className="text-muted-foreground">
            В момента сайтът изпитва технически проблем, молим за извинение!
          </p>
          <p className="text-sm text-muted-foreground">
            Моля, опитайте отново по-късно.
          </p>
        </div>
      </div>
    </div>
  );
}
