import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle, Plus, Search, Eye, CheckCircle, PackageCheck, XCircle } from 'lucide-react';
import purchaseService from '@/services/purchaseService';

const BASES = [
  'Central Command',
  'Fort Benning',
  'Fort Hood',
  'Fort Bragg',
];

const STATUS_COLORS = {
  Pending:   'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  Approved:  'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  Received:  'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  Cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

const EMPTY_FORM = {
  assetName: '',
  assetType: 'Equipment',
  quantity: 1,
  unitPrice: '',
  vendor: '',
  base: '',
  purchaseDate: new Date().toISOString().slice(0, 10),
  notes: '',
};

export const PurchasesPage = () => {
  const { user } = useAuth();
  const [purchases, setPurchases]           = useState([]);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');
  const [searchTerm, setSearchTerm]         = useState('');
  const [showDialog, setShowDialog]         = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [formData, setFormData]             = useState({ ...EMPTY_FORM, base: user?.base || '' });
  const [submitting, setSubmitting]         = useState(false);

  const isAdmin     = user?.role === 'Admin';
  const canCreate   = isAdmin || user?.role === 'Commander' || user?.role === 'Logistics';
  const canApprove  = isAdmin;
  const canReceive  = isAdmin || user?.role === 'Logistics';

  // ─── Data loading ────────────────────────────────────────────────────────
  const loadPurchases = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await purchaseService.getAll();
      setPurchases(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load purchases');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadPurchases(); }, [loadPurchases]);

  // ─── Form helpers ─────────────────────────────────────────────────────────
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await purchaseService.create({
        ...formData,
        unitPrice: Number(formData.unitPrice),
      });
      setShowDialog(false);
      setFormData({ ...EMPTY_FORM, base: user?.base || '' });
      await loadPurchases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create purchase order');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Actions ──────────────────────────────────────────────────────────────
  const handleApprove = async (id) => {
    try {
      await purchaseService.approve(id);
      await loadPurchases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve purchase');
    }
  };

  const handleReceive = async (id) => {
    try {
      await purchaseService.receive(id);
      await loadPurchases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark purchase as received');
    }
  };

  const handleCancel = async (id) => {
    try {
      await purchaseService.cancel(id, 'Cancelled by user');
      await loadPurchases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel purchase');
    }
  };

  // ─── Filtering ────────────────────────────────────────────────────────────
  const filteredPurchases = purchases.filter(
    (p) =>
      p.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.vendor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.base?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Purchases</h1>
          <p className="mt-2 text-muted-foreground">
            Track and manage equipment acquisitions
          </p>
        </div>
        {canCreate && (
          <Button onClick={() => setShowDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Purchase Order
          </Button>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-medium">Error</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Purchases</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by asset, vendor, or base..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Purchase Orders</CardTitle>
          <CardDescription>
            Total: {filteredPurchases.length} order{filteredPurchases.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading purchases...</p>
            </div>
          ) : filteredPurchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <PackageCheck className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-muted-foreground">No purchase orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Base</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPurchases.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="font-medium">{p.assetName}</TableCell>
                      <TableCell>{p.assetType}</TableCell>
                      <TableCell>{p.vendor}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.base}</TableCell>
                      <TableCell className="text-right">{p.quantity}</TableCell>
                      <TableCell className="text-right font-semibold">
                        ${(p.totalCost ?? p.quantity * p.unitPrice).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[p.status] || ''}`}>
                          {p.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {/* View */}
                          <Button
                            size="sm"
                            variant="ghost"
                            title="View details"
                            onClick={() => { setSelectedPurchase(p); setShowDetailDialog(true); }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {/* Approve */}
                          {canApprove && p.status === 'Pending' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-blue-600 hover:bg-blue-50"
                              title="Approve"
                              onClick={() => handleApprove(p._id)}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Mark received */}
                          {canReceive && p.status === 'Approved' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-green-600 hover:bg-green-50"
                              title="Mark as Received"
                              onClick={() => handleReceive(p._id)}
                            >
                              <PackageCheck className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Cancel */}
                          {canCreate && (p.status === 'Pending' || p.status === 'Approved') && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:bg-destructive/10"
                              title="Cancel"
                              onClick={() => handleCancel(p._id)}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Create Purchase Dialog ── */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New Purchase Order</DialogTitle>
            <DialogDescription>
              Submit a new equipment acquisition request
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="po-assetName">Asset Name</Label>
                <Input
                  id="po-assetName"
                  name="assetName"
                  placeholder="e.g., M4 Carbine Rifle"
                  value={formData.assetName}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="po-assetType">Asset Type</Label>
                <select
                  id="po-assetType"
                  name="assetType"
                  value={formData.assetType}
                  onChange={handleFormChange}
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="Vehicle">Vehicle</option>
                  <option value="Weapon">Weapon</option>
                  <option value="Ammunition">Ammunition</option>
                  <option value="Equipment">Equipment</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="po-base">Base</Label>
                {isAdmin ? (
                  <select
                    id="po-base"
                    name="base"
                    value={formData.base}
                    onChange={handleFormChange}
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Select base...</option>
                    {BASES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id="po-base"
                    name="base"
                    value={formData.base}
                    disabled
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="po-quantity">Quantity</Label>
                <Input
                  id="po-quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="po-unitPrice">Unit Price ($)</Label>
                <Input
                  id="po-unitPrice"
                  name="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.unitPrice}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="po-vendor">Vendor / Supplier</Label>
                <Input
                  id="po-vendor"
                  name="vendor"
                  placeholder="e.g., General Dynamics"
                  value={formData.vendor}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="po-purchaseDate">Purchase Date</Label>
                <Input
                  id="po-purchaseDate"
                  name="purchaseDate"
                  type="date"
                  value={formData.purchaseDate}
                  onChange={handleFormChange}
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="po-notes">Notes (optional)</Label>
                <Input
                  id="po-notes"
                  name="notes"
                  placeholder="Additional information..."
                  value={formData.notes}
                  onChange={handleFormChange}
                />
              </div>

              {/* Live total cost preview */}
              {formData.quantity > 0 && formData.unitPrice > 0 && (
                <div className="col-span-2 rounded-md bg-muted p-3 text-sm">
                  <span className="text-muted-foreground">Estimated Total: </span>
                  <span className="font-semibold">
                    ${(Number(formData.quantity) * Number(formData.unitPrice)).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Order'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Purchase Detail Dialog ── */}
      {selectedPurchase && (
        <Dialog
          open={showDetailDialog}
          onOpenChange={(open) => { if (!open) setSelectedPurchase(null); setShowDetailDialog(open); }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Purchase Order Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm">
              {[
                ['Asset', selectedPurchase.assetName],
                ['Type', selectedPurchase.assetType],
                ['Vendor', selectedPurchase.vendor],
                ['Base', selectedPurchase.base],
                ['Quantity', selectedPurchase.quantity],
                ['Unit Price', `$${selectedPurchase.unitPrice?.toLocaleString()}`],
                ['Total Cost', `$${(selectedPurchase.totalCost ?? selectedPurchase.quantity * selectedPurchase.unitPrice)?.toLocaleString()}`],
                ['Status', selectedPurchase.status],
                ['Recorded By', selectedPurchase.recordedBy?.name || '—'],
                ['Authorized By', selectedPurchase.authorizedBy?.name || '—'],
                ['Notes', selectedPurchase.notes || '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between border-b pb-1 last:border-0">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDetailDialog(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
