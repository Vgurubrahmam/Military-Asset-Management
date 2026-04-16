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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
  AlertCircle,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Eye,
} from 'lucide-react';
import transferService from '@/services/transferService';
import assetService from '@/services/assetService';

const BASES = [
  { id: 'Central Command', name: 'Central Command' },
  { id: 'Fort Benning', name: 'Fort Benning' },
  { id: 'Fort Hood', name: 'Fort Hood' },
  { id: 'Fort Bragg', name: 'Fort Bragg' },
];

export const TransfersPage = () => {
  const { user } = useAuth();
  const [transfers, setTransfers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [formData, setFormData] = useState({
    asset: '',
    quantity: 0,
    from: user?.base || '',
    to: '',
    reason: 'Redistribution',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadTransfers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await transferService.getAll();
      setTransfers(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load transfers');
      console.error('Error loading transfers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAssets = useCallback(async () => {
    try {
      const response = await assetService.getAll();
      setAssets(response.data || []);
    } catch (err) {
      console.error('Error loading assets:', err);
    }
  }, []);

  useEffect(() => {
    loadTransfers();
    loadAssets();
  }, [loadTransfers, loadAssets]);

  const handleOpenDialog = () => {
    setFormData({
      asset: '',
      quantity: 0,
      from: user?.base || '',
      to: '',
      reason: 'Redistribution',
    });
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.asset || !formData.from || !formData.to || !formData.reason) {
      setError('Please select an asset, source base, destination base, and reason.');
      return;
    }

    if (formData.from === formData.to) {
      setError('Source and destination bases must be different.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await transferService.initiate({
        assetId: formData.asset,
        quantity: formData.quantity,
        fromBase: formData.from,
        toBase: formData.to,
        reason: formData.reason,
      });
      handleCloseDialog();
      await loadTransfers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to initiate transfer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (transferId) => {
    try {
      await transferService.approve(transferId);
      await loadTransfers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to approve transfer');
    }
  };

  const handleCancel = async (transferId) => {
    try {
      await transferService.cancel(transferId);
      await loadTransfers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to cancel transfer');
    }
  };

  const filteredTransfers = transfers.filter(
    (transfer) =>
      transfer.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.fromBase?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.toBase?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canInitiate = user?.role === 'Admin' || user?.role === 'Logistics' || user?.role === 'Commander';
  const canApprove = user?.role === 'Admin';

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'Pending':
        return <AlertCircle className="h-4 w-4" />;
      case 'Cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Transfers</h1>
          <p className="mt-2 text-muted-foreground">
            Manage asset transfers between bases
          </p>
        </div>
        {canInitiate && (
          <Button onClick={handleOpenDialog}>
            <Plus className="mr-2 h-4 w-4" />
            New Transfer
          </Button>
        )}
      </div>

      {/* Error Message */}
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
          <CardTitle className="text-lg">Filter Transfers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by asset, from base, or to base..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transfers Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Transfer History</CardTitle>
          <CardDescription>
            Total: {filteredTransfers.length} transfer{filteredTransfers.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading transfers...</p>
            </div>
          ) : filteredTransfers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <p className="text-muted-foreground">No transfers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransfers.map((transfer) => (
                    <TableRow key={transfer._id}>
                      <TableCell className="font-medium">
                        {transfer.assetName}
                      </TableCell>
                      <TableCell className="text-right">
                        {transfer.quantity}
                      </TableCell>
                      <TableCell>{transfer.fromBase}</TableCell>
                      <TableCell>{transfer.toBase}</TableCell>
                      <TableCell className="max-w-xs truncate text-sm">
                        {transfer.reason || '-'}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                            transfer.status
                          )}`}
                        >
                          {getStatusIcon(transfer.status)}
                          {transfer.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedTransfer(transfer);
                              setShowDetailDialog(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {canApprove && transfer.status === 'Pending' && (
                            <>
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => handleApprove(transfer._id)}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleCancel(transfer._id)}
                              >
                                Reject
                              </Button>
                            </>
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

      {/* Create Transfer Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Initiate New Transfer</DialogTitle>
            <DialogDescription>
              Create a new asset transfer request between bases
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="asset">Asset</Label>
              <select
                id="asset"
                name="asset"
                value={formData.asset}
                onChange={handleFormChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select an asset...</option>
                {assets.map((asset) => (
                  <option key={asset._id} value={asset._id}>
                    {asset.assetName || asset.name} (Available: {asset.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="from">From Base</Label>
              <Input
                id="from"
                name="from"
                value={formData.from}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="to">To Base</Label>
              <select
                id="to"
                name="to"
                value={formData.to}
                onChange={handleFormChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select destination base...</option>
                {BASES.filter((b) => b.id !== formData.from).map((base) => (
                  <option key={base.id} value={base.id}>
                    {base.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <select
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleFormChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="Redistribution">Redistribution</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Resupply">Resupply</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Transfer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Transfer Detail Dialog */}
      {selectedTransfer && (
        <Dialog
          open={showDetailDialog}
          onOpenChange={(open) => !open && setSelectedTransfer(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Transfer Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Asset</p>
                  <p className="text-lg font-semibold">{selectedTransfer.assetName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                  <p className="text-lg font-semibold">{selectedTransfer.quantity}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">From</p>
                  <p className="text-lg font-semibold">{selectedTransfer.fromBase}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">To</p>
                  <p className="text-lg font-semibold">{selectedTransfer.toBase}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">Reason</p>
                  <p className="text-base">{selectedTransfer.reason || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                      selectedTransfer.status
                    )}`}
                  >
                    {getStatusIcon(selectedTransfer.status)}
                    {selectedTransfer.status}
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDetailDialog(false)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
