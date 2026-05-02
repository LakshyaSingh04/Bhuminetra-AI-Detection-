import React, { useCallback, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { InputData } from '@/types/dashboard';
import { useToast } from '@/hooks/use-toast';

interface CSVUploadProps {
  onDataUpload: (data: InputData[]) => void;
  isLoading?: boolean;
}

export const CSVUpload: React.FC<CSVUploadProps> = ({ onDataUpload, isLoading = false }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { toast } = useToast();

  const parseCSV = (csvText: string): InputData[] => {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
    
    const expectedHeaders = [
      'fos', 'seismic_events', 'displacement', 'blast_intensity', 
      'rock_type', 'rainfall', 'soil_moisture', 'temperature'
    ];
    
    // Check if all required headers are present
    const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
      throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
    }
    
    const data: InputData[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      if (values.length !== headers.length) {
        continue; // Skip malformed rows
      }
      
      try {
        const row: InputData = {
          fos: parseFloat(values[headers.indexOf('fos')]),
          seismic_events: parseInt(values[headers.indexOf('seismic_events')]),
          displacement: parseFloat(values[headers.indexOf('displacement')]),
          blast_intensity: parseFloat(values[headers.indexOf('blast_intensity')]),
          rock_type: values[headers.indexOf('rock_type')],
          rainfall: parseFloat(values[headers.indexOf('rainfall')]),
          soil_moisture: parseFloat(values[headers.indexOf('soil_moisture')]),
          temperature: parseFloat(values[headers.indexOf('temperature')]),
          timestamp: new Date().toISOString()
        };
        
        // Validate numeric values
        if (isNaN(row.fos) || isNaN(row.seismic_events) || isNaN(row.displacement) ||
            isNaN(row.blast_intensity) || isNaN(row.rainfall) || 
            isNaN(row.soil_moisture) || isNaN(row.temperature)) {
          continue; // Skip rows with invalid numeric data
        }
        
        data.push(row);
      } catch (e) {
        console.warn(`Skipping malformed row ${i + 1}`);
      }
    }
    
    return data;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setUploadStatus('idle');
      setErrorMessage('');
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select a CSV file.",
        variant: "destructive",
      });
    }
  };

  const handleUpload = useCallback(async () => {
    if (!file) return;
    
    setUploadStatus('processing');
    setErrorMessage('');
    
    try {
      const text = await file.text();
      const parsedData = parseCSV(text);
      
      if (parsedData.length === 0) {
        throw new Error('No valid data found in CSV file');
      }
      
      onDataUpload(parsedData);
      setUploadStatus('success');
      
      toast({
        title: "Upload successful",
        description: `Processed ${parsedData.length} data points.`,
      });
      
      // Reset after successful upload
      setTimeout(() => {
        setFile(null);
        setUploadStatus('idle');
        const input = document.getElementById('csv-input') as HTMLInputElement;
        if (input) input.value = '';
      }, 2000);
      
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      setErrorMessage(message);
      setUploadStatus('error');
      
      toast({
        title: "Upload failed",
        description: message,
        variant: "destructive",
      });
    }
  }, [file, onDataUpload, toast]);

  const downloadTemplate = () => {
    const headers = 'fos,seismic_events,displacement,blast_intensity,rock_type,rainfall,soil_moisture,temperature\n';
    const sampleData = '1.5,5,10.2,3.0,Granite,2.5,25.0,15.0\n1.2,8,15.5,5.5,Limestone,5.0,30.0,18.0\n';
    
    const blob = new Blob([headers + sampleData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'monitoring_data_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          CSV Data Upload
        </CardTitle>
        <CardDescription>
          Upload multiple data points from a CSV file for batch processing
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="csv-input">Select CSV File</Label>
          <Input
            id="csv-input"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={isLoading || uploadStatus === 'processing'}
          />
        </div>

        {file && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
            <FileText className="h-4 w-4" />
            <span className="text-sm">{file.name}</span>
            <span className="text-xs text-muted-foreground ml-auto">
              {(file.size / 1024).toFixed(1)} KB
            </span>
          </div>
        )}

        {uploadStatus === 'success' && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              CSV data uploaded and processed successfully!
            </AlertDescription>
          </Alert>
        )}

        {uploadStatus === 'error' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2">
          <Button
            onClick={handleUpload}
            disabled={!file || isLoading || uploadStatus === 'processing'}
            className="flex-1"
          >
            {uploadStatus === 'processing' ? 'Processing...' : 'Upload & Process'}
          </Button>
          <Button variant="outline" onClick={downloadTemplate}>
            Download Template
          </Button>
        </div>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>CSV should contain headers: fos, seismic_events, displacement, blast_intensity, rock_type, rainfall, soil_moisture, temperature</p>
          <p>Rock types: Granite, Limestone, Sandstone, Shale, Basalt</p>
        </div>
      </CardContent>
    </Card>
  );
};