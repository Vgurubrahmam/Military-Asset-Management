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
import { AlertCircle, Plus, Search, Eye, LogOut } from 'lucide-react';
import assignmentService from '@/services/assignmentService';
import assetService from '@/services/assetService';

export const AssignmentsPage = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showReturnDialog, setShowReturnDialog] = useState(false);
  const [returnQuantity, setReturnQuantity] = useState(0);
  const [returnCondition, setReturnCondition] = useState('Good');
  const [formData, setFormData] = useState({
    asset: '',
    quantity: 0,
    base: user?.base || '',
    usageType: 'Assignment',
    assignedTo: '',
    purpose: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await assignmentService.getAll();
      setAssignments(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assignments');
      console.error('Error loading assignments:', err);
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
    loadAssignments();
    loadAssets();
  }, [loadAssignments, loadAssets]);

  const handleOpenDialog = () => {
    setFormData({
      asset: '',
      quantity: 0,
      base: user?.base || '',
      usageType: 'Assignment',
      assignedTo: '',
      purpose: '',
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
    setSubmitting(true);

    try {
      await assignmentService.create({
        assetId: formData.asset,
        quantity: formData.quantity,
        base: formData.base,
        usageType: formData.usageType,
        assignedTo: formData.assignedTo,
        purpose: formData.purpose,
      });
      handleCloseDialog();
      await loadAssignments();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async () => {
    if (!selectedAssignment || returnQuantity <= 0) return;

    try {
      await assignmentService.return(selectedAssignment._id, {
        condition: returnCondition,
        notes: `Returned quantity: ${returnQuantity}. Condition: ${returnCondition}`,
      });
      setShowReturnDialog(false);
      setSelectedAssignment(null);
      setReturnQuantity(0);
      setReturnCondition('Good');
      await loadAssignments();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to return assignment');
    }
  };

  const filteredAssignments = assignments.filter(
    (assignment) =>
      assignment.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.assignedTo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canCreate = user?.role === 'Admin' || user?.role === 'Logistics';

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'Returned':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Assignments</h1>
          <p className="mt-2 text-muted-foreground">
            Manage equipment assignments to personnel
          </p>
        </div>
        {canCreate && (
          <Button onClick={handleOpenDialog}>
            <Plus className="mr-2 h-4 w-4" />
            New Assignment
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
          <CardTitle className="text-lg">Filter Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by asset or assigned personnel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignments Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Assignment History</CardTitle>
          <CardDescription>
            Total: {filteredAssignments.length} assignment
            {filteredAssignments.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading assignments...</p>
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <p className="text-muted-foreground">No assignments found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignments.map((assignment) => (
                    <TableRow key={assignment._id}>
                      <TableCell className="font-medium">
                        {assignment.assetName}
                      </TableCell>
                      <TableCell className="text-right">
                        {assignment.quantity}
                      </TableCell>
                      <TableCell>{assignment.assignedTo}</TableCell>
                      <TableCell className="max-w-xs truncate text-sm">
                        {assignment.purpose || '-'}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                            assignment.status
                          )}`}
                        >
                          {assignment.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedAssignment(assignment);
                              setShowDetailDialog(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {canCreate && assignment.status === 'Active' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setSelectedAssignment(assignment);
                                setReturnQuantity(assignment.quantity);
                                setShowReturnDialog(true);
                              }}
                            >
                              <LogOut className="h-4 w-4" />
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

      {/* Create Assignment Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
            <DialogDescription>
              Assign equipment to personnel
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
              <Label htmlFor="base">Base</Label>
              <Input
                id="base"
                name="base"
                value={formData.base}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="usageType">Usage Type</Label>
              <select
                id="usageType"
                name="usageType"
                value={formData.usageType}
                onChange={handleFormChange}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="Assignment">Assignment</option>
                <option value="Expenditure">Expenditure</option>
                <option value="Consumption">Consumption</option>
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
              <Label htmlFor="assignedTo">Assigned To (Name/ID)</Label>
              <Input
                id="assignedTo"
                name="assignedTo"
                placeholder="e.g., CPL John Smith"
                value={formData.assignedTo}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose</Label>
              <Input
                id="purpose"
                name="purpose"
                placeholder="e.g., Patrol duty, Training"
                value={formData.purpose}
                onChange={handleFormChange}
                required
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Assignment'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assignment Detail Dialog */}
      {selectedAssignment && (
        <Dialog
          open={showDetailDialog}
          onOpenChange={(open) => {
            if (!open) setSelectedAssignment(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assignment Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Asset</p>
                  <p className="text-lg font-semibold">
                    {selectedAssignment.assetName}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                  <p className="text-lg font-semibold">{selectedAssignment.quantity}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Assigned To
                  </p>
                  <p className="text-lg font-semibold">
                    {selectedAssignment.assignedTo}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                      selectedAssignment.status
                    )}`}
                  >
                    {selectedAssignment.status}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Purpose
                  </p>
                  <p className="text-base">{selectedAssignment.purpose || '-'}</p>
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

      {/* Return Assignment Dialog */}
      {selectedAssignment && (
        <Dialog
          open={showReturnDialog}
          onOpenChange={(open) => {
            if (!open) {
              setShowReturnDialog(false);
              setSelectedAssignment(null);
              setReturnQuantity(0);
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Return Equipment</DialogTitle>
              <DialogDescription>
                Record the return of equipment from {selectedAssignment.assignedTo}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Asset</p>
                <p className="text-lg font-semibold">
                  {selectedAssignment.assetName}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Assigned Quantity
                </p>
                <p className="text-lg font-semibold">{selectedAssignment.quantity}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="returnQuantity">Quantity Returned</Label>
                <Input
                  id="returnQuantity"
                  type="number"
                  min="1"
                  max={selectedAssignment.quantity}
                  value={returnQuantity}
                  onChange={(e) =>
                    setReturnQuantity(parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="returnCondition">Condition</Label>
                <select
                  id="returnCondition"
                  value={returnCondition}
                  onChange={(e) => setReturnCondition(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="Good">Good — restore stock</option>
                  <option value="Fair">Fair — restore stock</option>
                  <option value="Damaged">Damaged — do not restore stock</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReturnDialog(false)}
              >
                Cancel
              </Button>
              <Button type="button" onClick={handleReturn}>
                Confirm Return
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
