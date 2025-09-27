import React, { useState, useEffect } from 'react';
import config from '../constants';

const DashboardPage = ({ user, onLogout, manifest }) => {
  const [pears, setPears] = useState([]);
  const [dolphins, setDolphins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pears');

  // State for forms
  const [pearForm, setPearForm] = useState({ id: null, variety: '', description: '', origin: '', photo: null });
  const [dolphinForm, setDolphinForm] = useState({ id: null, species: '', habitat: '', description: '', photo: null });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [pearsResponse, dolphinsResponse] = await Promise.all([
        manifest.from('Pear').find({ include: ['owner'], sort: { createdAt: 'desc' } }),
        manifest.from('Dolphin').find({ include: ['owner'], sort: { createdAt: 'desc' } })
      ]);
      setPears(pearsResponse.data);
      setDolphins(dolphinsResponse.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFormSubmit = async (e, entity, formData, resetForm) => {
    e.preventDefault();
    const dataToSubmit = { ...formData };
    delete dataToSubmit.id;

    try {
      if (formData.id) { // Update
        await manifest.from(entity).update(formData.id, dataToSubmit);
      } else { // Create
        await manifest.from(entity).create(dataToSubmit);
      }
      resetForm();
      fetchData(); // Refresh data
    } catch (error) {
      console.error(`Failed to save ${entity}:`, error);
      alert(`Error: Could not save ${entity}.`);
    }
  };
  
  const handleFileChange = (e, setForm) => {
    const file = e.target.files[0];
    if (file) {
      setForm(prev => ({ ...prev, photo: file }));
    }
  };

  const handleDelete = async (entity, id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await manifest.from(entity).delete(id);
        fetchData(); // Refresh data
      } catch (error) {
        console.error(`Failed to delete ${entity}:`, error);
        alert(`Error: Could not delete ${entity}.`);
      }
    }
  };

  const resetPearForm = () => setPearForm({ id: null, variety: '', description: '', origin: '', photo: null });
  const resetDolphinForm = () => setDolphinForm({ id: null, species: '', habitat: '', description: '', photo: null });

  const renderForm = (entity, formData, setFormData, resetForm, fields) => (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">{formData.id ? 'Edit' : 'Add'} a {entity}</h2>
      <form onSubmit={(e) => handleFormSubmit(e, entity, formData, resetForm)} className="space-y-4">
        {fields.map(field => (
          <div key={field.name}>
            <label htmlFor={field.name} className="block text-sm font-medium text-gray-700">{field.label}</label>
            <input
              type="text"
              id={field.name}
              name={field.name}
              value={formData[field.name]}
              onChange={(e) => setFormData(prev => ({...prev, [field.name]: e.target.value}))}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700">Photo</label>
          <input type="file" onChange={(e) => handleFileChange(e, setFormData)} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
        </div>
        <div className="flex items-center space-x-4">
          <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
            {formData.id ? 'Save Changes' : 'Create'}
          </button>
          {formData.id && <button type="button" onClick={resetForm} className="text-sm font-medium text-gray-600 hover:text-gray-900">Cancel Edit</button>}
        </div>
      </form>
    </div>
  );

  const renderCard = (item, entity, setForm) => (
    <div key={item.id} className="bg-white rounded-lg shadow-lg overflow-hidden group">
        {item.photo?.url && <img src={item.photo.url} alt={item.variety || item.species} className="w-full h-48 object-cover" />}
        <div className="p-4">
          <h3 className="text-xl font-semibold text-gray-900">{item.variety || item.species}</h3>
          <p className="text-sm text-gray-500 mt-1">{item.origin || item.habitat}</p>
          <p className="text-gray-700 mt-2 text-sm">{item.description}</p>
          <p className="text-xs text-gray-400 mt-3">Added by: {item.owner?.name || 'Unknown'}</p>
          {user.id === item.ownerId && (
              <div className="mt-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setForm(item)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">EDIT</button>
                <button onClick={() => handleDelete(entity, item.id)} className="text-xs font-semibold text-red-600 hover:text-red-800">DELETE</button>
              </div>
          )}
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.name}!</h1>
          <div className="space-x-4">
            <a href={`${config.BACKEND_URL}/admin`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Admin Panel</a>
            <button onClick={onLogout} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700">Logout</button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                <button onClick={() => setActiveTab('pears')} className={`${activeTab === 'pears' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>Pears</button>
                <button onClick={() => setActiveTab('dolphins')} className={`${activeTab === 'dolphins' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>Dolphins</button>
            </nav>
        </div>

        {isLoading ? <p>Loading content...</p> : (
          <div>
            {activeTab === 'pears' && (
              <div>
                {renderForm('Pear', pearForm, setPearForm, resetPearForm, [
                  { name: 'variety', label: 'Variety' },
                  { name: 'origin', label: 'Origin' },
                  { name: 'description', label: 'Description' }
                ])}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pears.map(item => renderCard(item, 'Pear', setPearForm))}
                </div>
              </div>
            )}
            {activeTab === 'dolphins' && (
              <div>
                {renderForm('Dolphin', dolphinForm, setDolphinForm, resetDolphinForm, [
                  { name: 'species', label: 'Species' },
                  { name: 'habitat', label: 'Habitat' },
                  { name: 'description', label: 'Description' }
                ])}
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dolphins.map(item => renderCard(item, 'Dolphin', setDolphinForm))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
