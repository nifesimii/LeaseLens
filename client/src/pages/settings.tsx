import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Settings as SettingsIcon, 
  Database, 
  Globe, 
  Bell, 
  Shield, 
  DollarSign,
  Building,
  FileText,
  Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    // System Settings
    companyName: "LeaseFlow Nigeria Ltd",
    companyAddress: "Victoria Island, Lagos, Nigeria",
    defaultCurrency: "NGN",
    defaultIBR: "18.75",
    
    // Document AI Settings
    documentAIEnabled: true,
    ocrConfidenceThreshold: "85",
    autoProcessDocuments: true,
    
    // Calculation Settings
    defaultLeaseClassification: "finance",
    useNigerianTaxRates: true,
    deprecationMethod: "straight-line",
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: false,
    expiryAlertDays: "90",
    
    // Security Settings
    twoFactorAuth: false,
    sessionTimeout: "60",
    auditLog: true,
  });

  const updateSetting = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your configuration has been successfully updated.",
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">System Configuration</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Configure your Nigerian IFRS 16 lease management system settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Company Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="w-5 h-5" />
              <span>Company Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={settings.companyName}
                onChange={(e) => updateSetting("companyName", e.target.value)}
                placeholder="Your company name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyAddress">Company Address</Label>
              <Input
                id="companyAddress"
                value={settings.companyAddress}
                onChange={(e) => updateSetting("companyAddress", e.target.value)}
                placeholder="Company headquarters address"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="defaultCurrency">Default Currency</Label>
              <Select value={settings.defaultCurrency} onValueChange={(value) => updateSetting("defaultCurrency", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NGN">Nigerian Naira (₦)</SelectItem>
                  <SelectItem value="USD">US Dollar ($)</SelectItem>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                  <SelectItem value="GBP">British Pound (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* IFRS 16 Calculation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5" />
              <span>IFRS 16 Calculations</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="defaultIBR">Default Nigerian IBR (%)</Label>
              <Input
                id="defaultIBR"
                type="number"
                step="0.01"
                value={settings.defaultIBR}
                onChange={(e) => updateSetting("defaultIBR", e.target.value)}
                placeholder="18.75"
              />
              <p className="text-xs text-gray-500">Based on current CBN monetary policy rate</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="defaultLeaseClassification">Default Lease Classification</Label>
              <Select value={settings.defaultLeaseClassification} onValueChange={(value) => updateSetting("defaultLeaseClassification", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="finance">Finance Lease</SelectItem>
                  <SelectItem value="operating">Operating Lease</SelectItem>
                  <SelectItem value="auto">Auto-detect</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Use Nigerian Tax Rates</Label>
                <p className="text-xs text-gray-500">Apply local Nigerian tax calculations</p>
              </div>
              <Switch
                checked={settings.useNigerianTaxRates}
                onCheckedChange={(checked) => updateSetting("useNigerianTaxRates", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Document Processing Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Document Processing</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Document AI Processing</Label>
                <p className="text-xs text-gray-500">Enable Google Document AI for OCR</p>
              </div>
              <Switch
                checked={settings.documentAIEnabled}
                onCheckedChange={(checked) => updateSetting("documentAIEnabled", checked)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ocrThreshold">OCR Confidence Threshold (%)</Label>
              <Input
                id="ocrThreshold"
                type="number"
                min="0"
                max="100"
                value={settings.ocrConfidenceThreshold}
                onChange={(e) => updateSetting("ocrConfidenceThreshold", e.target.value)}
              />
              <p className="text-xs text-gray-500">Minimum confidence level for extracted data</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-process Documents</Label>
                <p className="text-xs text-gray-500">Automatically process uploaded documents</p>
              </div>
              <Switch
                checked={settings.autoProcessDocuments}
                onCheckedChange={(checked) => updateSetting("autoProcessDocuments", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="w-5 h-5" />
              <span>Notifications</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-xs text-gray-500">Receive notifications via email</p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => updateSetting("emailNotifications", checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>SMS Notifications</Label>
                <p className="text-xs text-gray-500">Receive notifications via SMS</p>
              </div>
              <Switch
                checked={settings.smsNotifications}
                onCheckedChange={(checked) => updateSetting("smsNotifications", checked)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiryAlert">Lease Expiry Alert (Days)</Label>
              <Input
                id="expiryAlert"
                type="number"
                min="1"
                max="365"
                value={settings.expiryAlertDays}
                onChange={(e) => updateSetting("expiryAlertDays", e.target.value)}
              />
              <p className="text-xs text-gray-500">Days before lease expiry to send alerts</p>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>Security & Access</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Two-Factor Authentication</Label>
                <p className="text-xs text-gray-500">Require 2FA for user login</p>
              </div>
              <Switch
                checked={settings.twoFactorAuth}
                onCheckedChange={(checked) => updateSetting("twoFactorAuth", checked)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (Minutes)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                min="5"
                max="480"
                value={settings.sessionTimeout}
                onChange={(e) => updateSetting("sessionTimeout", e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Audit Logging</Label>
                <p className="text-xs text-gray-500">Log all user actions for compliance</p>
              </div>
              <Switch
                checked={settings.auditLog}
                onCheckedChange={(checked) => updateSetting("auditLog", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Database Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="w-5 h-5" />
              <span>Database & Backup</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Database Status</Label>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Connected to Neon PostgreSQL</span>
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Backup Schedule</Label>
              <Select defaultValue="daily">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">Every Hour</SelectItem>
                  <SelectItem value="daily">Daily at 2 AM</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Data Retention</Label>
              <Select defaultValue="2years">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1year">1 Year</SelectItem>
                  <SelectItem value="2years">2 Years</SelectItem>
                  <SelectItem value="5years">5 Years</SelectItem>
                  <SelectItem value="permanent">Permanent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save Configuration</span>
        </Button>
      </div>
    </div>
  );
}