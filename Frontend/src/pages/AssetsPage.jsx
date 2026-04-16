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
import { AlertCircle, Edit2, Trash2, Plus, Search, AlertTriangle } from 'lucide-react';
import assetService from '@/services/assetService';

export const AssetsPage = () => {
  const { user } = useAuth();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create'); // 'create' or 'edit'
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [formData, setFormData] = useState({
    assetName: '',
    assetCode: '',
    type: 'Equipment',
    description: '',
    quantity: 0,
    base: '',
    status: 'Available',
    unitPrice: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const getAssetName = (asset) => asset.assetName || asset.name || '-';
  const getAssetCode = (asset) => asset.assetCode || asset.serialNumber || '-';
  const getAssetCategory = (asset) => asset.type || asset.category || '-';

  const loadAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await assetService.getAll();
      setAssets(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assets');
      console.error('Error loading assets:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleOpenDialog = (mode, asset = null) => {
    setDialogMode(mode);
    if (mode === 'edit' && asset) {
      setSelectedAsset(asset);
      setFormData({
        assetName: getAssetName(asset),
        assetCode: getAssetCode(asset),
        type: getAssetCategory(asset),
        description: asset.description || '',
        quantity: asset.quantity || 0,
        base: asset.base || user?.base || '',
        status: asset.status || 'Available',
        unitPrice: asset.unitPrice ?? '',
      });
    } else {
      setFormData({
        assetName: '',
        assetCode: '',
        type: 'Equipment',
        description: '',
        quantity: 0,
        base: user?.base || '',
        status: 'Available',
        unitPrice: '',
      });
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setSelectedAsset(null);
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
    setSubmitting(true);

    try {
      if (dialogMode === 'create') {
        await assetService.create({
          assetName: formData.assetName,
          assetCode: formData.assetCode,
          type: formData.type,
          description: formData.description,
          quantity: formData.quantity,
          base: formData.base,
          status: formData.status,
          unitPrice: formData.unitPrice === '' ? undefined : Number(formData.unitPrice),
        });
      } else {
        await assetService.update(selectedAsset._id, {
          assetName: formData.assetName,
          assetCode: formData.assetCode,
          type: formData.type,
          description: formData.description,
          quantity: formData.quantity,
          base: formData.base,
          status: formData.status,
          unitPrice: formData.unitPrice === '' ? undefined : Number(formData.unitPrice),
        });
      }
      handleCloseDialog();
      await loadAssets();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save asset');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (assetId) => {
    try {
      await assetService.delete(assetId);
      setDeleteConfirm(null);
      await loadAssets();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete asset');
    }
  };

  const filteredAssets = assets.filter(
    (asset) =>
      getAssetName(asset).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCode(asset).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCategory(asset).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canEdit = user?.role === 'Admin' || user?.role === 'Commander';
  const canDelete = user?.role === 'Admin';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Assets</h1>
          <p className="mt-2 text-muted-foreground">
            Manage military assets and equipment
          </p>
        </div>
        {canEdit && (
          <Button onClick={() => handleOpenDialog('create')}>
            <Plus className="mr-2 h-4 w-4" />
            New Asset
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

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Assets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, serial number, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assets Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Asset Inventory</CardTitle>
          <CardDescription>
            Total: {filteredAssets.length} asset{filteredAssets.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading assets...</p>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <p className="text-muted-foreground">No assets found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Serial Number</TableHead>
                    <TableHead>Base</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssets.map((asset) => (
                    <TableRow key={asset._id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{getAssetName(asset)}</p>
                          <p className="text-sm text-muted-foreground">
                            {asset.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getAssetCategory(asset)}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {getAssetCode(asset)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {asset.base || '-'}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {asset.quantity}
                      </TableCell>
                      <TableCell>
                        {asset.quantity < 10 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                            <AlertTriangle className="h-3 w-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                            In Stock
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {canEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenDialog('edit', asset)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteConfirm(asset)}
                            >
                              <Trash2 className="h-4 w-4" />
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

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'create' ? 'Create New Asset' : 'Edit Asset'}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === 'create'
                ? 'Add a new asset to the inventory'
                : 'Update asset information'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="assetName">Asset Name</Label>
              <Input
                id="assetName"
                name="assetName"
                placeholder="e.g., Humvee M1151"
                value={formData.assetName}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assetCode">Asset Code</Label>
              <Input
                id="assetCode"
                name="assetCode"
                placeholder="e.g., VEH-001"
                value={formData.assetCode}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleFormChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="Vehicle">Vehicle</option>
                <option value="Weapon">Weapon</option>
                <option value="Ammunition">Ammunition</option>
                <option value="Equipment">Equipment</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="base">Base</Label>
              <Input
                id="base"
                name="base"
                placeholder="e.g., Fort Benning"
                value={formData.base}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleFormChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="Available">Available</option>
                <option value="InUse">In Use</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Damaged">Damaged</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                placeholder="Optional description"
                value={formData.description}
                onChange={handleFormChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min="0"
                value={formData.quantity}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitPrice">Unit Price</Label>
              <Input
                id="unitPrice"
                name="unitPrice"
                type="number"
                min="0"
                step="0.01"
                placeholder="Optional unit price"
                value={formData.unitPrice}
                onChange={handleFormChange}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Asset'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <Dialog
          open={!!deleteConfirm}
          onOpenChange={(open) => !open && setDeleteConfirm(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Asset</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{deleteConfirm.assetName}"? This action
                cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => handleDelete(deleteConfirm._id)}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
