import React, { useState, useMemo } from 'react';
import { useAdminData, AdminActionType } from './AdminDataContext';
import { Product, AdminOrder } from '../../types';
import { Table, TableRow, TableCell } from '../common/Table';
import { Modal } from '../common/Modal';
import { Search, Edit, Trash2, Plus } from 'lucide-react';

const ProductForm: React.FC<{ product?: Product; onClose: () => void; }> = ({ product, onClose }) => {
    const { dispatch } = useAdminData();
    const [formData, setFormData] = useState({
        name: product?.name || '',
        description: product?.description || '',
        price: product?.price || 0,
        category: product?.category || 'Consumables',
        brand: product?.brand || '',
        stock: product?.stock || 0,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'price' || name === 'stock' ? Number(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const productData: Product = {
            id: product?.id || Date.now(),
            ...formData,
            image: product?.image || `https://picsum.photos/seed/p${Date.now()}/400/400`,
            rating: product?.rating || 0,
        };
        dispatch({ type: product ? AdminActionType.UPDATE_PRODUCT : AdminActionType.ADD_PRODUCT, payload: productData });
        onClose();
    };

    const inputClass = "w-full bg-background-dark border border-border-dark rounded-lg p-2 text-text-primary-dark";
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" className={inputClass} required />
            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className={inputClass} rows={3} required />
            <div className="grid grid-cols-2 gap-4">
                <input name="price" value={formData.price} onChange={handleChange} type="number" placeholder="Price" className={inputClass} required />
                <input name="stock" value={formData.stock} onChange={handleChange} type="number" placeholder="Stock" className={inputClass} required />
                <input name="brand" value={formData.brand} onChange={handleChange} placeholder="Brand" className={inputClass} required />
                <select name="category" value={formData.category} onChange={handleChange} className={inputClass} required>
                    <option value="Consumables">Consumables</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Instruments">Instruments</option>
                    <option value="Restoratives">Restoratives</option>
                </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-border-dark px-4 py-2 rounded-md font-semibold">Cancel</button>
                <button type="submit" className="bg-brand-primary text-white px-4 py-2 rounded-md font-semibold">Save Product</button>
            </div>
        </form>
    );
};

const ProductsTab: React.FC = () => {
    const { state, dispatch } = useAdminData();
    const [search, setSearch] = useState('');
    const [editingProduct, setEditingProduct] = useState<Product | null | 'new'>(null);
    const filteredProducts = useMemo(() => state.products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [state.products, search]);
    const handleDelete = (product: Product) => {
        if (window.confirm(`Delete ${product.name}?`)) {
            dispatch({ type: AdminActionType.DELETE_PRODUCT, payload: { id: product.id } });
        }
    };
    return (<>
        <div className="bg-surface-dark p-4 rounded-lg border border-border-dark flex flex-wrap gap-4 items-center">
            <div className="relative flex-grow"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-dark" size={18} /><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${state.products.length} products...`} className="w-full bg-background-dark p-2 pl-10 rounded-md border border-border-dark"/></div>
            <button onClick={() => setEditingProduct('new')} className="bg-brand-primary text-white font-semibold py-2 px-4 rounded-lg text-sm flex items-center gap-2"><Plus size={16}/> Add Product</button>
        </div>
        <Table headers={['Product', 'Category', 'Brand', 'Price', 'Stock', 'Actions']}>
            {filteredProducts.map(p => (<TableRow key={p.id}><TableCell isPrimary>{p.name}</TableCell><TableCell>{p.category}</TableCell><TableCell>{p.brand}</TableCell><TableCell>₹{p.price.toFixed(2)}</TableCell><TableCell>{p.stock}</TableCell><TableCell><div className="flex gap-2"><button onClick={() => setEditingProduct(p)} className="p-2 hover:bg-border-dark rounded-md"><Edit size={16}/></button><button onClick={() => handleDelete(p)} className="p-2 hover:bg-border-dark rounded-md text-red-400"><Trash2 size={16}/></button></div></TableCell></TableRow>))}
        </Table>
        <Modal isOpen={!!editingProduct} onClose={() => setEditingProduct(null)} title={editingProduct === 'new' ? 'Add New Product' : 'Edit Product'}><ProductForm product={editingProduct === 'new' ? undefined : editingProduct as Product} onClose={() => setEditingProduct(null)} /></Modal>
    </>);
};

const OrdersTab: React.FC = () => {
    const { state, dispatch } = useAdminData();
    const [search, setSearch] = useState('');
    const filteredOrders = useMemo(() => state.orders.filter(o => o.id.toLowerCase().includes(search.toLowerCase()) || o.customerName.toLowerCase().includes(search.toLowerCase())), [state.orders, search]);
    const handleStatusChange = (order: AdminOrder, status: AdminOrder['status']) => {
        dispatch({ type: AdminActionType.UPDATE_ORDER, payload: { ...order, status } });
    };
    return (<>
        <div className="bg-surface-dark p-4 rounded-lg border border-border-dark flex flex-wrap gap-4 items-center"><div className="relative flex-grow"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-dark" size={18} /><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${state.orders.length} orders...`} className="w-full bg-background-dark p-2 pl-10 rounded-md border border-border-dark"/></div></div>
        <Table headers={['Order ID', 'Customer', 'Date', 'Total', 'Status']}>
            {filteredOrders.map(o => (<TableRow key={o.id}><TableCell isPrimary>{o.id}</TableCell><TableCell>{o.customerName}</TableCell><TableCell>{o.date}</TableCell><TableCell>₹{o.total.toFixed(2)}</TableCell><TableCell><select value={o.status} onChange={e => handleStatusChange(o, e.target.value as AdminOrder['status'])} className="bg-background-dark p-1 rounded-md border border-border-dark text-xs"><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></TableCell></TableRow>))}
        </Table>
    </>);
};

export const StoreManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState('products');
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-dark">Store Management</h1>
            <div className="border-b border-border-dark"><nav className="-mb-px flex gap-6"><button onClick={() => setActiveTab('products')} className={`py-3 px-1 border-b-2 text-sm font-semibold ${activeTab === 'products' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary-dark'}`}>Products</button><button onClick={() => setActiveTab('orders')} className={`py-3 px-1 border-b-2 text-sm font-semibold ${activeTab === 'orders' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary-dark'}`}>Orders</button></nav></div>
            <div className="space-y-4">{activeTab === 'products' ? <ProductsTab /> : <OrdersTab />}</div>
        </div>
    );
};