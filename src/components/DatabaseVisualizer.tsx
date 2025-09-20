'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Plus, 
  Edit, 
  Trash2, 
  Link, 
  Eye,
  Settings,
  Table,
  Key,
  ArrowRight,
  Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DatabaseTable {
  id: string;
  name: string;
  fields: DatabaseField[];
  relationships: DatabaseRelationship[];
}

interface DatabaseField {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'object' | 'array';
  required: boolean;
  unique: boolean;
  indexed: boolean;
  defaultValue?: any;
}

interface DatabaseRelationship {
  id: string;
  fromTable: string;
  toTable: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many' | 'many-to-one';
  fromField: string;
  toField: string;
}

export default function DatabaseVisualizer() {
  const [tables, setTables] = useState<DatabaseTable[]>([
    {
      id: '1',
      name: 'users',
      fields: [
        { id: '1', name: 'id', type: 'string', required: true, unique: true, indexed: true },
        { id: '2', name: 'email', type: 'string', required: true, unique: true, indexed: true },
        { id: '3', name: 'name', type: 'string', required: true, unique: false, indexed: false },
        { id: '4', name: 'createdAt', type: 'date', required: true, unique: false, indexed: true },
      ],
      relationships: []
    },
    {
      id: '2',
      name: 'projects',
      fields: [
        { id: '5', name: 'id', type: 'string', required: true, unique: true, indexed: true },
        { id: '6', name: 'name', type: 'string', required: true, unique: false, indexed: false },
        { id: '7', name: 'userId', type: 'string', required: true, unique: false, indexed: true },
        { id: '8', name: 'status', type: 'string', required: true, unique: false, indexed: true },
      ],
      relationships: [
        { id: '1', fromTable: 'projects', toTable: 'users', type: 'many-to-one', fromField: 'userId', toField: 'id' }
      ]
    }
  ]);
  const [selectedTable, setSelectedTable] = useState<DatabaseTable | null>(tables[0]);
  const [showAddTable, setShowAddTable] = useState(false);
  const [showAddField, setShowAddField] = useState(false);
  const [newTable, setNewTable] = useState({ name: '', description: '' });
  const [newField, setNewField] = useState({
    name: '',
    type: 'string' as const,
    required: false,
    unique: false,
    indexed: false,
    defaultValue: ''
  });

  const addTable = () => {
    if (!newTable.name.trim()) {
      toast.error('Table name is required');
      return;
    }

    const table: DatabaseTable = {
      id: Math.random().toString(36).substr(2, 9),
      name: newTable.name,
      fields: [],
      relationships: []
    };

    setTables([...tables, table]);
    setNewTable({ name: '', description: '' });
    setShowAddTable(false);
    toast.success('Table created successfully!');
  };

  const addField = () => {
    if (!selectedTable || !newField.name.trim()) {
      toast.error('Field name is required');
      return;
    }

    const field: DatabaseField = {
      id: Math.random().toString(36).substr(2, 9),
      ...newField
    };

    const updatedTables = tables.map(table => 
      table.id === selectedTable.id 
        ? { ...table, fields: [...table.fields, field] }
        : table
    );

    setTables(updatedTables);
    setSelectedTable({ ...selectedTable, fields: [...selectedTable.fields, field] });
    setNewField({ name: '', type: 'string', required: false, unique: false, indexed: false, defaultValue: '' });
    setShowAddField(false);
    toast.success('Field added successfully!');
  };

  const deleteTable = (tableId: string) => {
    setTables(tables.filter(t => t.id !== tableId));
    if (selectedTable?.id === tableId) {
      setSelectedTable(tables.length > 1 ? tables.find(t => t.id !== tableId) || null : null);
    }
    toast.success('Table deleted successfully!');
  };

  const deleteField = (fieldId: string) => {
    if (!selectedTable) return;

    const updatedFields = selectedTable.fields.filter(f => f.id !== fieldId);
    const updatedTables = tables.map(table => 
      table.id === selectedTable.id 
        ? { ...table, fields: updatedFields }
        : table
    );

    setTables(updatedTables);
    setSelectedTable({ ...selectedTable, fields: updatedFields });
    toast.success('Field deleted successfully!');
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'string': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'number': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'boolean': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'date': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'object': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'array': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const generateSchema = () => {
    const schema = tables.map(table => ({
      name: table.name,
      fields: table.fields.map(field => ({
        name: field.name,
        type: field.type,
        required: field.required,
        unique: field.unique,
        indexed: field.indexed,
        defaultValue: field.defaultValue
      })),
      relationships: table.relationships
    }));

    const schemaText = JSON.stringify(schema, null, 2);
    navigator.clipboard.writeText(schemaText);
    toast.success('Database schema copied to clipboard!');
  };

  return (
    <div className="h-full flex bg-slate-50 dark:bg-slate-900">
      {/* Sidebar - Tables List */}
      <div className="w-80 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Database className="w-5 h-5" />
              <span>Database Schema</span>
            </h3>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddTable(true)}
              className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateSchema}
            className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <Zap className="w-4 h-4" />
            <span>Generate Schema</span>
          </motion.button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {tables.map((table) => (
            <motion.div
              key={table.id}
              whileHover={{ scale: 1.02 }}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                selectedTable?.id === table.id
                  ? 'bg-blue-100 dark:bg-blue-900 border-2 border-blue-500'
                  : 'bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border-2 border-transparent'
              }`}
              onClick={() => setSelectedTable(table)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Table className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">{table.name}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-muted-foreground">
                    {table.fields.length} fields
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTable(table.id);
                    }}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Content - Table Details */}
      <div className="flex-1 flex flex-col">
        {selectedTable ? (
          <>
            {/* Table Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{selectedTable.name}</h2>
                  <p className="text-muted-foreground">
                    {selectedTable.fields.length} fields • {selectedTable.relationships.length} relationships
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAddField(true)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Field</span>
                </motion.button>
              </div>
            </div>

            {/* Fields List */}
            <div className="flex-1 p-6">
              <h3 className="text-lg font-semibold mb-4">Fields</h3>
              <div className="space-y-3">
                {selectedTable.fields.map((field) => (
                  <motion.div
                    key={field.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Key className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{field.name}</span>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(field.type)}`}>
                          {field.type}
                        </span>
                        {field.required && (
                          <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-full text-xs font-medium">
                            Required
                          </span>
                        )}
                        {field.unique && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-medium">
                            Unique
                          </span>
                        )}
                        {field.indexed && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full text-xs font-medium">
                            Indexed
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => deleteField(field.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {field.defaultValue && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Default: {field.defaultValue}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>

              {selectedTable.fields.length === 0 && (
                <div className="text-center py-12">
                  <Database className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h4 className="text-lg font-semibold mb-2">No fields yet</h4>
                  <p className="text-muted-foreground mb-4">
                    Add fields to define your table structure
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowAddField(true)}
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Add Your First Field
                  </motion.button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Database className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No table selected</h3>
              <p className="text-muted-foreground">
                Select a table from the sidebar to view its structure
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add Table Modal */}
      {showAddTable && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-semibold mb-4">Create New Table</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Table Name</label>
                <input
                  type="text"
                  value={newTable.name}
                  onChange={(e) => setNewTable({ ...newTable, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                  placeholder="e.g., users, products, orders"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                <textarea
                  value={newTable.description}
                  onChange={(e) => setNewTable({ ...newTable, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                  rows={3}
                  placeholder="Describe what this table stores..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddTable(false)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={addTable}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Create Table
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Field Modal */}
      {showAddField && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-semibold mb-4">Add New Field</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Field Name</label>
                <input
                  type="text"
                  value={newField.name}
                  onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                  placeholder="e.g., email, name, age"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Field Type</label>
                <select
                  value={newField.type}
                  onChange={(e) => setNewField({ ...newField, type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="string">String</option>
                  <option value="number">Number</option>
                  <option value="boolean">Boolean</option>
                  <option value="date">Date</option>
                  <option value="object">Object</option>
                  <option value="array">Array</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Default Value (Optional)</label>
                <input
                  type="text"
                  value={newField.defaultValue}
                  onChange={(e) => setNewField({ ...newField, defaultValue: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                  placeholder="e.g., '', 0, false"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newField.required}
                    onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Required</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newField.unique}
                    onChange={(e) => setNewField({ ...newField, unique: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Unique</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newField.indexed}
                    onChange={(e) => setNewField({ ...newField, indexed: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Indexed</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddField(false)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={addField}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add Field
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
