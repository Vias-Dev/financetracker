"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  CheckCircle,
  Building,
  Users,
  CreditCard
} from "lucide-react";

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [businessInfo, setBusinessInfo] = useState({
    name: "",
    type: "",
    startDate: "",
    currency: "USD"
  });
  
  const [initialAssets, setInitialAssets] = useState([
    { id: 1, name: "Checking Account", type: "CASH", value: "" }
  ]);
  
  const [initialTransactions, setInitialTransactions] = useState([
    { id: 1, description: "", amount: "", type: "INCOME", category: "" }
  ]);

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = () => {
    // In a real app, this would save the initial data to the database
    console.log("Onboarding complete!", { businessInfo, initialAssets, initialTransactions });
    // Redirect to dashboard
  };

  const addAsset = () => {
    setInitialAssets([
      ...initialAssets,
      { id: Date.now(), name: "", type: "CASH", value: "" }
    ]);
  };

  const removeAsset = (id: number) => {
    if (initialAssets.length > 1) {
      setInitialAssets(initialAssets.filter(asset => asset.id !== id));
    }
  };

  const updateAsset = (id: number, field: string, value: string) => {
    setInitialAssets(
      initialAssets.map(asset =>
        asset.id === id ? { ...asset, [field]: value } : asset
      )
    );
  };

  const addTransaction = () => {
    setInitialTransactions([
      ...initialTransactions,
      { id: Date.now(), description: "", amount: "", type: "INCOME", category: "" }
    ]);
  };

  const removeTransaction = (id: number) => {
    if (initialTransactions.length > 1) {
      setInitialTransactions(initialTransactions.filter(trans => trans.id !== id));
    }
  };

  const updateTransaction = (id: number, field: string, value: string) => {
    setInitialTransactions(
      initialTransactions.map(trans =>
        trans.id === id ? { ...trans, [field]: value } : trans
      )
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Finance Tracker</h1>
          <p className="text-gray-600">Let's set up your business financial profile</p>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="text-center pb-3">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Step {step} of {totalSteps}</h2>
              <Badge variant="secondary">Progress: {Math.round(progress)}%</Badge>
            </div>
            <Progress value={progress} className="w-full h-2" />
          </CardHeader>
          
          <CardContent className="p-6">
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-6">
                  <Building className="h-5 w-5 text-blue-500" />
                  <h3 className="text-lg font-medium">Business Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name</Label>
                    <Input
                      id="businessName"
                      placeholder="Enter your business name"
                      value={businessInfo.name}
                      onChange={(e) => setBusinessInfo({...businessInfo, name: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="businessType">Business Type</Label>
                    <Select value={businessInfo.type} onValueChange={(value) => setBusinessInfo({...businessInfo, type: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sole-proprietorship">Sole Proprietorship</SelectItem>
                        <SelectItem value="partnership">Partnership</SelectItem>
                        <SelectItem value="llc">LLC</SelectItem>
                        <SelectItem value="corporation">Corporation</SelectItem>
                        <SelectItem value="non-profit">Non-Profit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Business Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={businessInfo.startDate}
                      onChange={(e) => setBusinessInfo({...businessInfo, startDate: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={businessInfo.currency} onValueChange={(value) => setBusinessInfo({...businessInfo, currency: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="JPY">JPY (¥)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
            
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-6">
                  <Wallet className="h-5 w-5 text-green-500" />
                  <h3 className="text-lg font-medium">Initial Assets</h3>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4">
                  Add your initial assets to start tracking your financial position
                </p>
                
                <div className="space-y-4">
                  {initialAssets.map((asset, index) => (
                    <div key={asset.id} className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-5">
                        <Label htmlFor={`assetName-${asset.id}`}>Asset Name</Label>
                        <Input
                          id={`assetName-${asset.id}`}
                          placeholder="e.g. Checking Account"
                          value={asset.name}
                          onChange={(e) => updateAsset(asset.id, 'name', e.target.value)}
                        />
                      </div>
                      
                      <div className="col-span-3">
                        <Label htmlFor={`assetType-${asset.id}`}>Type</Label>
                        <Select value={asset.type} onValueChange={(value) => updateAsset(asset.id, 'type', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CASH">Cash</SelectItem>
                            <SelectItem value="EQUITY">Equity</SelectItem>
                            <SelectItem value="PROPERTY">Property</SelectItem>
                            <SelectItem value="DEBT">Debt</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="col-span-3">
                        <Label htmlFor={`assetValue-${asset.id}`}>Value</Label>
                        <Input
                          id={`assetValue-${asset.id}`}
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={asset.value}
                          onChange={(e) => updateAsset(asset.id, 'value', e.target.value)}
                        />
                      </div>
                      
                      <div className="col-span-1">
                        {index > 0 && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="icon"
                            onClick={() => removeAsset(asset.id)}
                          >
                            <CreditCard className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  <Button type="button" variant="outline" onClick={addAsset}>
                    + Add Another Asset
                  </Button>
                </div>
              </div>
            )}
            
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
                  <h3 className="text-lg font-medium">Initial Transactions</h3>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4">
                  Add your recent transactions to get started
                </p>
                
                <div className="space-y-4">
                  {initialTransactions.map((trans, index) => (
                    <div key={trans.id} className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-4">
                        <Label htmlFor={`transDesc-${trans.id}`}>Description</Label>
                        <Input
                          id={`transDesc-${trans.id}`}
                          placeholder="e.g. Initial investment"
                          value={trans.description}
                          onChange={(e) => updateTransaction(trans.id, 'description', e.target.value)}
                        />
                      </div>
                      
                      <div className="col-span-2">
                        <Label htmlFor={`transType-${trans.id}`}>Type</Label>
                        <Select value={trans.type} onValueChange={(value) => updateTransaction(trans.id, 'type', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="INCOME">Income</SelectItem>
                            <SelectItem value="EXPENSE">Expense</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="col-span-3">
                        <Label htmlFor={`transCategory-${trans.id}`}>Category</Label>
                        <Input
                          id={`transCategory-${trans.id}`}
                          placeholder="e.g. Investment, Rent"
                          value={trans.category}
                          onChange={(e) => updateTransaction(trans.id, 'category', e.target.value)}
                        />
                      </div>
                      
                      <div className="col-span-2">
                        <Label htmlFor={`transAmount-${trans.id}`}>Amount</Label>
                        <Input
                          id={`transAmount-${trans.id}`}
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={trans.amount}
                          onChange={(e) => updateTransaction(trans.id, 'amount', e.target.value)}
                        />
                      </div>
                      
                      <div className="col-span-1">
                        {index > 0 && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="icon"
                            onClick={() => removeTransaction(trans.id)}
                          >
                            <CreditCard className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  <Button type="button" variant="outline" onClick={addTransaction}>
                    + Add Another Transaction
                  </Button>
                </div>
              </div>
            )}
            
            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={prevStep} disabled={step === 1}>
                Previous
              </Button>
              
              {step < totalSteps ? (
                <Button onClick={nextStep}>
                  Next
                </Button>
              ) : (
                <Button onClick={handleSubmit}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Complete Setup
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>Having trouble? <a href="#" className="text-blue-600 hover:underline">Contact support</a></p>
        </div>
      </div>
    </div>
  );
}