import React from 'react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Crown, Zap } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { PricingTable } from '@clerk/nextjs';
import { Button } from './ui/button';

const UpgradeModal = ({ isOpen, onClose, restrictedTool, reason}) => {

    const getToolName = (toolId) => {
        const toolNames = {
            backgroud: "AI Background Tools",
            ai_extender: "AI Image Extender",
            ai_edits: "AI Editor",
            projects:"More than 3 projects",
        };
        return toolNames[toolId] || "Premium feature";
    }

  return (
<Dialog open={isOpen} onOpenChange={onClose}>
  <DialogContent className="sm:max-w-4xl bg-slate-800 border-white/10 max-h-[90vh] overflow-y-auto">
    <DialogHeader>
        <div className='flex items-center gap-3'>
            <Crown className="h-6 w-6 text-yellow-500"/>
            <DialogTitle className='text-white text-2xl font-bold'>
                Upgrade to Pro
            </DialogTitle>
        </div>
    </DialogHeader>
    <div className='space-y-6'>
        {restrictedTool && (
            <Alert className="bg-amber-500/10 border-amber-500/20">
                <Zap className="h-5 w-5 text-amber-400" />
                <AlertDescription className="text-amber-300/80">
                    <div className='font-semibold text-amber-400 mb-1'>
                        {getToolName(restrictedTool)} - Pro feature.
                    </div>
                    {reason ||
                       `${getToolName(restrictedTool)} is available for Pixxel Pro users. Upgrade to access this feature and enhance your creative possibilities!`}
                </AlertDescription>
            </Alert>
        )}
        <PricingTable
        checkoutProps={{
            appearance:{
                elements:{
                    drawerRoot:{
                        zIndex: 20000,
                    },
                },
            },
        }}
        />
    </div>

        <DialogFooter className="flex justify-end pt-6">
            <Button
            variant="ghost"
            onClick={onClose}
            className="text-white/70 hover:text-white">
                Maybe Later
            </Button>
        </DialogFooter>
  </DialogContent>
</Dialog>
  );
};

export default UpgradeModal;
