import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFileInvoiceDollar } from '@fortawesome/free-solid-svg-icons'
import { useGetInvoicesQuery, useUpdateInvoiceMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'
import useAuth from '../../hooks/useAuth'

const formatMoney = (amount, currency = 'NGN') => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0)
const InvoicesPage = () => {
    useTitle('Invoices | Fire Phones')
    const { isDemo } = useAuth()
    const { data: invoices = [], isLoading, isError } = useGetInvoicesQuery()
    const [updateInvoice, { isLoading: saving }] = useUpdateInvoiceMutation()
    const [message, setMessage] = useState('')
    const setStatus = async (invoice, status) => { try { await updateInvoice({ id: invoice._id, status, paymentMethod: 'Recorded in portfolio demo' }).unwrap(); setMessage(`${invoice.invoiceNumber} marked ${status.toLowerCase()}.`) } catch (err) { setMessage(err?.data?.message || 'Could not update this invoice.') } }
    return <section className="workspace-page"><div className="workspace-heading"><div><p className="eyebrow">BILLING OVERVIEW</p><h1>Invoices</h1><p>Quotes create invoices when customers approve. Record payment status for the repair file.</p></div></div><div className="demo-note"><FontAwesomeIcon icon={faFileInvoiceDollar} /><div><strong>Payment recording only</strong><p>This portfolio app does not collect card details or process real payments.</p></div></div>{message && <p className="inline-state" role="status">{message}</p>}{isError && <p className="form-alert">Could not load invoices.</p>}
        {isLoading ? <div className="panel">Loading invoices…</div> : invoices.length ? <div className="panel inventory-table-wrap"><table className="inventory-table invoice-table"><thead><tr><th>Invoice</th><th>Customer / repair</th><th>Issued</th><th>Total</th><th>Status</th>{!isDemo && <th>Payment action</th>}</tr></thead><tbody>{invoices.map(invoice => <tr key={invoice._id}><td><strong>{invoice.invoiceNumber}</strong></td><td>{invoice.repair?.customer?.name || 'Customer'}<small>{invoice.repair?.ticketNumber || 'Repair'}</small></td><td>{new Date(invoice.issuedAt).toLocaleDateString()}</td><td><strong>{formatMoney(invoice.total, invoice.currency)}</strong></td><td><span className={`status-pill ${invoice.status === 'Paid' ? 'status-pill--success' : ''}`}>{invoice.status}</span></td>{!isDemo && <td>{invoice.status === 'Paid' ? <span>{invoice.paymentMethod || 'Recorded'}</span> : <button className="button button--quiet" disabled={saving || invoice.status === 'Void'} onClick={() => setStatus(invoice, 'Paid')}>Record as paid</button>}</td>}</tr>)}</tbody></table></div> : <div className="panel empty-state"><FontAwesomeIcon icon={faFileInvoiceDollar} /><h2>No invoices yet.</h2><p>Invoices appear after a customer approves a repair estimate.</p></div>}
    </section>
}
export default InvoicesPage
