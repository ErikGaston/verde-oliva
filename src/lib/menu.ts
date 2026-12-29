// Producto como lo muestra el menú público, con el rubro ya resuelto a su nombre.
export interface ProductoMenu {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precioCentavos: number;
  destacado?: boolean;
}
