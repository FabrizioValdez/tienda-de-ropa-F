export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string | null;
  category_id: number | null;
  brand_id: number | null;
  size: string | null;
  color: string | null;
  Category?: { id: number; name: string };
  Brand?: { id: number; name: string };
}

export interface ProductsResponse {
  data: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProductForm {
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: File;
}