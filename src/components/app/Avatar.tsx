import { Icon } from "./Icon";

/** Foto de perfil guardada en el dispositivo; sin foto, el icono de siempre. */
export function ProfileAvatar({ photo }: { photo?: string | undefined }) {
  return (
    <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary-800 text-primary-950">
      {photo ? <img src={photo} alt="Tu foto de perfil" className="h-full w-full object-cover" /> : <Icon name="person" size={52} />}
    </span>
  );
}
