import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { FaArrowLeft } from 'react-icons/fa';

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = id && id !== 'create';

  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    image: '',
    brand: '',
    category: '',
    countInStock: 0,
    description: '',
    availableSizes: [],
    availableColors: [],
    variants: [],
  });

  const [newSize, setNewSize] = useState('');
  const [newColor, setNewColor] = useState('');
  const [variantForm, setVariantForm] = useState({
    size: '',
    color: '',
    price: 0,
    stock: 0,
  });

  const { name, price, image, brand, category, countInStock, description, availableSizes, availableColors, variants } = formData;

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`);
      return data;
    },
    enabled: !!isEdit,
  });

  useEffect(() => {
    if (isEdit && product) {
      setFormData({
        name: product.name,
        price: product.price,
        image: product.image,
        brand: product.brand || '',
        category: product.category,
        countInStock: product.countInStock || 0,
        description: product.description,
        availableSizes: product.availableSizes || [],
        availableColors: product.availableColors || [],
        variants: product.variants || [],
      });
    }
  }, [product, isEdit]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addSize = () => {
    if (newSize && !availableSizes.includes(newSize)) {
      setFormData({ ...formData, availableSizes: [...availableSizes, newSize] });
      setNewSize('');
    }
  };

  const removeSize = (size) => {
    setFormData({
      ...formData,
      availableSizes: availableSizes.filter(s => s !== size),
      variants: variants.filter(v => v.size !== size)
    });
  };

  const addColor = () => {
    if (newColor && !availableColors.includes(newColor)) {
      setFormData({ ...formData, availableColors: [...availableColors, newColor] });
      setNewColor('');
    }
  };

  const removeColor = (color) => {
    setFormData({
      ...formData,
      availableColors: availableColors.filter(c => c !== color),
      variants: variants.filter(v => v.color !== color)
    });
  };

  const addVariant = () => {
    if (!variantForm.size || !variantForm.color) {
      toast.error('Please select size and color');
      return;
    }

    // Check if variant already exists
    let exists = false;
    for (let i = 0; i < variants.length; i++) {
      if (variants[i].size === variantForm.size && variants[i].color === variantForm.color) {
        exists = true;
        break;
      }
    }

    if (exists) {
      toast.error('Variant already exists');
      return;
    }

    setFormData({
      ...formData,
      variants: [...variants, { ...variantForm }]
    });
    setVariantForm({ size: '', color: '', price: 0, stock: 0 });
  };

  const removeVariant = (index) => {
    const newVariants = [];
    for (let i = 0; i < variants.length; i++) {
      if (i !== index) {
        newVariants.push(variants[i]);
      }
    }
    setFormData({ ...formData, variants: newVariants });
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setFormData({ ...formData, variants: newVariants });
  };

  const submitProductMutation = useMutation({
    mutationFn: (productData) => {
      if (isEdit) {
        return api.put(`/products/${id}`, productData);
      } else {
        return api.post('/products', productData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      if (isEdit) {
        queryClient.invalidateQueries(['product', id]);
        toast.success('Product updated');
      } else {
        toast.success('Product created');
      }
      navigate('/admin/productlist');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || (isEdit ? 'Update failed' : 'Creation failed'));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    submitProductMutation.mutate({
      name,
      price: Number(price),
      image,
      brand,
      category,
      countInStock: Number(countInStock),
      description,
      availableSizes,
      availableColors,
      variants,
    });
  };

  if (isEdit && isLoading) return <div className="text-center py-12">Loading...</div>;
  if (isEdit && error) return <div className="text-center py-12 text-red-500">Error loading product</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <Link to="/admin/productlist" className="inline-flex items-center text-gray-600 hover:text-primary mb-6">
        <FaArrowLeft className="mr-2" /> Go Back
      </Link>

      <div className="max-w-2xl mx-auto bg-white p-8 shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">{isEdit ? 'Edit Product' : 'Create Product'}</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Name</label>
            <input
              type="text"
              name="name"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Price</label>
            <input
              type="number"
              name="price"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={price}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Image URL</label>
            <input
              type="text"
              name="image"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={image}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Brand</label>
            <input
              type="text"
              name="brand"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={brand}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Count In Stock</label>
            <input
              type="number"
              name="countInStock"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={countInStock}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Category</label>
            <input
              type="text"
              name="category"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={category}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Description</label>
            <textarea
              name="description"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary h-32"
              value={description}
              onChange={handleChange}
            ></textarea>
          </div>

          {/* Available Sizes */}
          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Available Sizes</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {availableSizes.map((size) => (
                <span key={size} className="px-3 py-1 bg-gray-200 text-gray-700 text-sm flex items-center gap-2">
                  {size}
                  <button type="button" onClick={() => removeSize(size)} className="text-red-500 font-bold">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                placeholder="Add new size (e.g., S, M, L, XL)"
              />
              <button type="button" onClick={addSize} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Add</button>
            </div>
          </div>

          {/* Available Colors */}
          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Available Colors</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {availableColors.map((color) => (
                <span key={color} className="px-3 py-1 bg-gray-200 text-gray-700 text-sm flex items-center gap-2">
                  {color}
                  <button type="button" onClick={() => removeColor(color)} className="text-red-500 font-bold">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                placeholder="Add new color (e.g., Black, White, Blue)"
              />
              <button type="button" onClick={addColor} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Add</button>
            </div>
          </div>

          {/* Variants Management */}
          <div>
            <label className="block text-gray-600 text-sm font-semibold mb-2">Variants (Size/Color/Price/Stock)</label>

            {/* Add New Variant */}
            <div className="border border-gray-300 p-4 rounded mb-4">
              <h3 className="font-semibold mb-3">Add New Variant</h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <select
                  value={variantForm.size}
                  onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                  className="border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                >
                  <option value="">Select Size</option>
                  {availableSizes.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
                <select
                  value={variantForm.color}
                  onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                  className="border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                >
                  <option value="">Select Color</option>
                  {availableColors.map((color) => (
                    <option key={color} value={color}>{color}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Price"
                  value={variantForm.price}
                  onChange={(e) => setVariantForm({ ...variantForm, price: Number(e.target.value) })}
                  className="border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={variantForm.stock}
                  onChange={(e) => setVariantForm({ ...variantForm, stock: Number(e.target.value) })}
                  className="border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                />
              </div>
              <button type="button" onClick={addVariant} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 w-full">Add Variant</button>
            </div>

            {/* Existing Variants List */}
            {variants.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold">Existing Variants</h3>
                {variants.map((variant, index) => (
                  <div key={index} className="border border-gray-200 p-3 rounded bg-gray-50">
                    <div className="grid grid-cols-5 gap-2 items-center">
                      <div>
                        <span className="text-xs text-gray-600">Size</span>
                        <p className="font-semibold">{variant.size}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-600">Color</span>
                        <p className="font-semibold">{variant.color}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-600">Price</span>
                        <input
                          type="number"
                          value={variant.price}
                          onChange={(e) => updateVariant(index, 'price', Number(e.target.value))}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        />
                      </div>
                      <div>
                        <span className="text-xs text-gray-600">Stock</span>
                        <input
                          type="number"
                          value={variant.stock}
                          onChange={(e) => updateVariant(index, 'stock', Number(e.target.value))}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        />
                      </div>
                      <button type="button" onClick={() => removeVariant(index)} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded font-bold hover:bg-red-600 transition"
          >
            {isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductEdit;