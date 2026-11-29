import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBoxOpen, faPlus } from '@fortawesome/free-solid-svg-icons'
import { useArchiveInventoryPartMutation, useGetInventoryQuery, useSaveInventoryPartMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'
import useAuth from '../../hooks/useAuth'

const initial = { sku: '', name: '', device: '', quantity: 0, reorderAt: 2, unitCost: 0, customerPrice: '' }
const InventoryPage = () => {
    useTitle('Parts inventory | Fire Phones')
    const { isDemo } = useAuth()
    const { data: parts = [], isLoading, isError } = useGetInventoryQuery()
    const [savePart, { isLoading: saving }] = useSaveInventoryPartMutation()
    const [archivePart] = useArchiveInventoryPartMutation()
    const [form, setForm] = useState(initial)
    const [message, setMessage] = useState('')
    const lowStock = parts.filter(part => part.quantity <= part.reorderAt)
    const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    const submit = async event => { event.preventDefault(); try { await savePart(form).unwrap(); setForm(initial); setMessage('Inventory updated.') } catch (err) { setMessage(err?.data?.message || 'Could not save inventory item.') } }
    const edit = part => setForm({ ...part })
    const archive = async id => { try { await archivePart(id).unwrap(); setMessage('Part archived.') } catch { setMessage('Could not archive this part.') } }
    return <section className="workspace-page"><div className="workspace-heading"><div><p className="eyebrow">PARTS & SUPPLIES</p><h1>Inventory</h1><p>Track frequently used parts and catch low stock before it delays a repair.</p></div><div className="inventory-summary"><strong>{lowStock.length}</strong><span>low-stock items</span></div></div>
        {message && <p className="inline-state" role="status">{message}</p>}{isError && <p className="form-alert">Could not load inventory.</p>}
        <div className="management-grid"><section className="panel"><div className="panel-heading"><div><p className="eyebrow">STOCK ON HAND</p><h2>Parts list</h2></div></div>{isLoading ? <p>Loading…</p> : <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>Part</th><th>Compatible device</th><th>In stock</th><th>Unit cost</th>{!isDemo && <th>Actions</th>}</tr></thead><tbody>{parts.map(part => <tr key={part._id} className={part.quantity <= part.reorderAt ? 'inventory-low' : ''}><td><strong>{part.name}</strong><small>{part.sku}</small></td><td>{part.device}</td><td><span className="stock-count">{part.quantity}</span><small>Reorder at {part.reorderAt}</small></td><td>{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(part.unitCost)}</td>{!isDemo && <td><div className="management-row__actions"><button className="button button--quiet" onClick={() => edit(part)}>Edit</button><button className="button button--quiet" onClick={() => archive(part._id)}>Archive</button></div></td>}</tr>)}</tbody></table>{!parts.length && <div className="empty-state"><FontAwesomeIcon icon={faBoxOpen} /><h3>No inventory items yet.</h3></div>}</div>}</section>
            {!isDemo && <form className="panel management-form" onSubmit={submit}><p className="eyebrow">{form._id ? 'EDIT STOCK' : 'ADD A PART'}</p><h2>{form._id ? form.name : 'New inventory item'}</h2><label>SKU<input name="sku" value={form.sku} onChange={update} required /></label><label>Part name<input name="name" value={form.name} onChange={update} required /></label><label>Compatible device<input name="device" value={form.device} onChange={update} required /></label><div className="field-grid"><label>Quantity<input name="quantity" type="number" min="0" value={form.quantity} onChange={update} required /></label><label>Reorder alert at<input name="reorderAt" type="number" min="0" value={form.reorderAt} onChange={update} required /></label></div><label>Unit cost (NGN)<input name="unitCost" type="number" min="0" value={form.unitCost} onChange={update} required /></label><label>Customer estimate (NGN, optional)<input name="customerPrice" type="number" min="0" value={form.customerPrice ?? ''} onChange={update} /><small>Shown in the public parts guide. Internal unit cost stays private.</small></label><div className="management-form__actions"><button className="button button--accent" disabled={saving}><FontAwesomeIcon icon={faPlus} /> {saving ? 'Saving…' : form._id ? 'Save stock' : 'Add part'}</button>{form._id && <button type="button" className="button button--quiet" onClick={() => setForm(initial)}>Cancel</button>}</div></form>}
        </div>
    </section>
}
export default InventoryPage
