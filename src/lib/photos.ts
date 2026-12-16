import lisboa from "@/assets/photos/lisboa.webp";
import londres from "@/assets/photos/londres.webp";
import paris from "@/assets/photos/paris.webp";
import rio from "@/assets/photos/rio.webp";
import roma from "@/assets/photos/roma.webp";
import marrakech from "@/assets/photos/marrakech.webp";
import croacia from "@/assets/photos/croacia.webp";
import vegas from "@/assets/photos/vegas.webp";
import madrid from "@/assets/photos/madrid.webp";
import berlin from "@/assets/photos/berlin.webp";
import atenas from "@/assets/photos/atenas.webp";
import praga from "@/assets/photos/praga.webp";
import restTrattoria from "@/assets/photos/rest-trattoria.webp";
import restPub from "@/assets/photos/rest-pub.webp";
import restBistro from "@/assets/photos/rest-bistro.webp";
import restPizza from "@/assets/photos/rest-pizza.webp";
import actSagrada from "@/assets/photos/act-sagrada.webp";
import actSurf from "@/assets/photos/act-surf.webp";
import actTapas from "@/assets/photos/act-tapas.webp";
import actCooking from "@/assets/photos/act-cooking.webp";
import car from "@/assets/photos/car.webp";
import car_kia from "@/assets/photos/car-kia.webp";
import car_rav4 from "@/assets/photos/car-rav4.webp";
import car_fiat from "@/assets/photos/car-fiat.webp";
import car_golf from "@/assets/photos/car-golf.webp";
import car_tesla from "@/assets/photos/car-tesla.webp";
import car_clio from "@/assets/photos/car-clio.webp";
import car_vito from "@/assets/photos/car-vito.webp";
import car_mini from "@/assets/photos/car-mini.webp";
import car_bmw from "@/assets/photos/car-bmw.webp";
import car_corolla from "@/assets/photos/car-corolla.webp";
import avatarLucie from "@/assets/photos/avatar-lucie.webp";
import avatarHarry from "@/assets/photos/avatar-harry.webp";
import avatarMarta from "@/assets/photos/avatar-marta.webp";
import avatarLuca from "@/assets/photos/avatar-luca.webp";
import avatarAiko from "@/assets/photos/avatar-aiko.webp";
import avatarDiego from "@/assets/photos/avatar-diego.webp";

export const photos = {
  lisboa,
  londres,
  paris,
  rio,
  roma,
  marrakech,
  croacia,
  vegas,
  madrid,
  berlin,
  atenas,
  praga,
  restTrattoria,
  restPub,
  restBistro,
  restPizza,
  actSagrada,
  actSurf,
  actTapas,
  actCooking,
  car,
  car_kia,
  car_rav4,
  car_fiat,
  car_golf,
  car_tesla,
  car_clio,
  car_vito,
  car_mini,
  car_bmw,
  car_corolla,
  avatarLucie,
  avatarHarry,
  avatarMarta,
  avatarLuca,
  avatarAiko,
  avatarDiego,
} as const;

export type PhotoKey = keyof typeof photos;

function isPhotoKey(key: string): key is PhotoKey {
  return key in photos;
}

export function photo(key: string | undefined): string {
  if (key && isPhotoKey(key)) return photos[key];
  return photos.madrid;
}

/** Busca una foto que encaje con el nombre de una ciudad o país escrito por el usuario. */
export function photoForPlace(place: string): PhotoKey {
  const p = place
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const table: [string[], PhotoKey][] = [
    [["lisboa", "portugal", "oporto"], "lisboa"],
    [["londres", "london", "reino unido", "inglaterra"], "londres"],
    [["paris", "francia"], "paris"],
    [["rio", "brasil"], "rio"],
    [["roma", "italia"], "roma"],
    [["marrakech", "marruecos"], "marrakech"],
    [["croacia", "dubrovnik", "split"], "croacia"],
    [["vegas", "estados unidos", "eeuu", "los angeles"], "vegas"],
    [["berlin", "alemania"], "berlin"],
    [["atenas", "grecia"], "atenas"],
    [["praga", "chequia"], "praga"],
    [["barcelona"], "actSagrada"],
  ];
  for (const [words, key] of table) if (words.some((w) => p.includes(w))) return key;
  return "madrid";
}
