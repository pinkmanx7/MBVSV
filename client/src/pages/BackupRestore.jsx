import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Database, 
  Upload, 
  ShieldCheck, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

const BackupRestore = ({ token }) => {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleBackup = async () => {
    setLoading(true);
    setStatusMessage(language === 'ta' ? 'கோப்புறையைத் தேர்ந்தெடுக்கிறது...' : 'Opening folder selection dialog...');
    try {
      // 1. Ask backend to prompt for folder
      const chooseResponse = await fetch('/api/backups/choose-folder', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!chooseResponse.ok) {
        throw new Error(language === 'ta' ? 'கோப்புறை தேர்வு தோல்வியடைந்தது.' : 'Folder selection failed.');
      }
      
      const { folderPath } = await chooseResponse.json();
      if (!folderPath) {
        setStatusMessage('');
        setLoading(false);
        return; // User cancelled
      }

      setStatusMessage(language === 'ta' ? 'காப்பு நகல் (Backup) உருவாக்கப்படுகிறது...' : 'Creating database backup...');

      // 2. Perform backup to folder path
      const backupResponse = await fetch('/api/backups/create-to-folder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ folderPath })
      });

      if (backupResponse.ok) {
        const data = await backupResponse.json();
        alert(
          language === 'ta' 
            ? `வெற்றிகரமாக காப்பு நகல் (Backup) உருவாக்கப்பட்டது!\n\nகோப்பு: ${data.fileName}\nசேமிக்கப்பட்ட இடம்: ${folderPath}`
            : `Database backup created successfully!\n\nFile: ${data.fileName}\nSaved in: ${folderPath}`
        );
      } else {
        const errorData = await backupResponse.json();
        alert((language === 'ta' ? 'காப்பு நகல் தோல்வியடைந்தது: ' : 'Backup failed: ') + errorData.message);
      }
    } catch (err) {
      console.error(err);
      alert(language === 'ta' ? 'பிழை: ' + err.message : 'Error: ' + err.message);
    } finally {
      setLoading(false);
      setStatusMessage('');
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    setStatusMessage(language === 'ta' ? 'மீட்டமைக்க வேண்டிய கோப்பைத் தேர்ந்தெடுக்கிறது...' : 'Opening file selection dialog...');
    try {
      // 1. Ask backend to prompt for file
      const chooseResponse = await fetch('/api/backups/choose-file', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!chooseResponse.ok) {
        throw new Error(language === 'ta' ? 'கோப்பு தேர்வு தோல்வியடைந்தது.' : 'File selection failed.');
      }

      const { filePath } = await chooseResponse.json();
      if (!filePath) {
        setStatusMessage('');
        setLoading(false);
        return; // User cancelled
      }

      // 2. Double confirmation verify alert
      const confirmMsg = language === 'ta'
        ? `மீட்டமைப்பை உறுதிப்படுத்துக (Restore Verification):\n\nநீங்கள் தேர்ந்தெடுக்கப்பட்ட கோப்பிலிருந்து தரவுத்தளத்தை மீட்டமைக்க விரும்புகிறீர்களா?\n\nகோப்பு: ${filePath}\n\nஎச்சரிக்கை: தற்போதைய அனைத்து தரவுகளும் இந்த கோப்பைக் கொண்டு மாற்றப்படும்!`
        : `Verify Database Restore:\n\nAre you sure you want to restore the database from this file?\n\nFile: ${filePath}\n\nWarning: This will overwrite all current database content!`;
      
      const proceed = window.confirm(confirmMsg);
      if (!proceed) {
        setStatusMessage('');
        setLoading(false);
        return;
      }

      setStatusMessage(language === 'ta' ? 'தரவுத்தளம் மீட்டமைக்கப்படுகிறது...' : 'Restoring database...');

      // 3. Perform restore from file path
      const restoreResponse = await fetch('/api/backups/restore-from-file', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ filePath })
      });

      if (restoreResponse.ok) {
        alert(
          language === 'ta'
            ? 'தரவுத்தளம் வெற்றிகரமாக மீட்டமைக்கப்பட்டது! மென்பொருள் இப்போது மீண்டும் துவங்கும்.'
            : 'Database restored successfully! The system will reload now.'
        );
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        const errorData = await restoreResponse.json();
        alert((language === 'ta' ? 'மீட்டமைப்பு தோல்வியடைந்தது: ' : 'Restoration failed: ') + errorData.message);
      }
    } catch (err) {
      console.error(err);
      alert(language === 'ta' ? 'பிழை: ' + err.message : 'Error: ' + err.message);
    } finally {
      setLoading(false);
      setStatusMessage('');
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: 'calc(100vh - 120px)',
      padding: '20px',
      textAlign: 'center'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '750px',
        width: '100%',
        padding: '40px',
        backgroundColor: '#fff',
        boxShadow: '0 15px 30px rgba(13, 44, 108, 0.08)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
      }}>
        <div>
          <h2 style={{ color: '#0d2c6c', fontWeight: 800, margin: '0 0 8px 0', fontSize: '1.4rem' }}>
            {language === 'ta' ? 'காப்பு நகல் & மீட்டமைப்பு' : 'Backup & Restore'}
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>
            {language === 'ta' 
              ? 'உங்கள் தரவுத்தளத்தை பாதுகாப்பாக சேமிக்கவும் அல்லது சேமித்த கோப்பிலிருந்து மீட்டமைக்கவும்.' 
              : 'Safely backup your database to a folder or restore from a previously saved backup file.'}
          </p>
        </div>

        {loading ? (
          <div style={{
            padding: '50px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '15px'
          }}>
            <RefreshCw size={40} className="spin" style={{ color: '#0d2c6c' }} />
            <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#0d2c6c' }}>
              {statusMessage}
            </span>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginTop: '10px'
          }}>
            {/* Backup Action Card */}
            <div 
              onClick={handleBackup}
              className="dashboard-card"
              style={{
                border: '1.5px solid #e2e8f0',
                borderRadius: '20px',
                padding: '30px 20px',
                backgroundColor: '#f8fafc',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '15px',
                transition: 'all 0.2s ease-in-out',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0d2c6c';
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <div style={{
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                padding: '16px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Database size={32} />
              </div>
              <h4 style={{ color: '#0d2c6c', fontWeight: 800, margin: 0, fontSize: '1rem' }}>
                {language === 'ta' ? 'காப்பு நகல் எடுக்கவும்' : 'Backup Database'}
              </h4>
              <p style={{ color: '#64748b', fontSize: '0.74rem', margin: 0, lineHeight: '1.4' }}>
                {language === 'ta'
                  ? 'கணினியில் ஒரு கோப்புறையைத் தேர்ந்தெடுத்து காப்பு நகல் கோப்பை அங்கேயே பத்திரப்படுத்திக் கொள்ளவும்.'
                  : 'Choose a folder on your computer to save a backup file of your current database.'}
              </p>
            </div>

            {/* Restore Action Card */}
            <div 
              onClick={handleRestore}
              className="dashboard-card"
              style={{
                border: '1.5px solid #e2e8f0',
                borderRadius: '20px',
                padding: '30px 20px',
                backgroundColor: '#f8fafc',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '15px',
                transition: 'all 0.2s ease-in-out',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#ea580c';
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <div style={{
                backgroundColor: '#ffedd5',
                color: '#ea580c',
                padding: '16px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Upload size={32} />
              </div>
              <h4 style={{ color: '#0d2c6c', fontWeight: 800, margin: 0, fontSize: '1rem' }}>
                {language === 'ta' ? 'மீட்டமைக்கவும்' : 'Restore Database'}
              </h4>
              <p style={{ color: '#64748b', fontSize: '0.74rem', margin: 0, lineHeight: '1.4' }}>
                {language === 'ta'
                  ? 'முன்பு சேமித்த காப்பு நகல் கோப்பைத் தேர்ந்தெடுத்து தரவுத்தளத்தை மீட்டமைத்துக் கொள்ளவும்.'
                  : 'Select a previously saved backup file to restore your database back to that point.'}
              </p>
            </div>
          </div>
        )}

        <div style={{
          marginTop: '10px',
          borderTop: '1px solid #e2e8f0',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          color: '#16a34a',
          fontSize: '0.75rem',
          fontWeight: 700
        }}>
          <ShieldCheck size={16} />
          <span>
            {language === 'ta' 
              ? 'பாதுகாப்பான மற்றும் எளிமையான காப்பு நகல் முறை செயல்படுத்தப்பட்டுள்ளது.' 
              : 'Secure & simplified data management is active.'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;
