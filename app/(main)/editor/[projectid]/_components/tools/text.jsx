"use client";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useCanvas } from '@/context/context';
import { IText } from 'fabric';
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Italic, Trash2, Type, Underline } from 'lucide-react';
import React, { useState, useEffect } from 'react';

const FONT_FAMILIES = [
    "Arial",
    "Arial Black",
    "Helvetica",
    "Times New Roman",
    "Verdana",
    "Courier New",
    "Georgia",
    "Impact",
    "Comic Sans MS",
];

const FONT_SIZES = { min: 8, max: 120, default: 20 };

const TextControls = () => {
    const { canvasEditor } = useCanvas();
    const [selectedText, setSelectedText] = useState(null); //Currently selected text object
    const [fontFamily, setFontFamily] = useState("Arial"); //Current font family
    const [fontSize, setFontSize] = useState(FONT_SIZES.default); //Current font size
    const [textColor, setTextColor] = useState("#000000"); //Current text color
    const [textAlign, setTextAlign] = useState("left"); //Current text alignment 
    const [_, setChanged] = useState(0); //Force re-render trigger for button states

    // Check if selected object is text
    const updateSelectedText = () => {
        if (!canvasEditor) return;
        const activeObject = canvasEditor.getActiveObject();
        if (activeObject && activeObject.type === "i-text") {
            setSelectedText(activeObject);

            //Sync UI controls with the selected texts current properties
            setFontFamily(activeObject.fontFamily || "Arial");
            setFontSize(activeObject.fontSize || FONT_SIZES.default);
            setTextColor(activeObject.fill || "#000000");
            setTextAlign(activeObject.textAlign || "left");
        } else {
            //No text selected reset UI controls
            setSelectedText(null);
        }
    };

    useEffect(() => {
        if (!canvasEditor) return;

        updateSelectedText();

        const handleSelectionCreated = () => updateSelectedText(); //When user selects an object
        const handleSelectionUpdated = () => updateSelectedText(); //When selection changes to different
        const handleSelectionCleared = () => setSelectedText(null); //When user deselects everything

        canvasEditor.on("selection:created", handleSelectionCreated);
        canvasEditor.on("selection:updated", handleSelectionUpdated);
        canvasEditor.on("selection:cleared", handleSelectionCleared);

        return () => {
            canvasEditor.off("selection:created", handleSelectionCreated);
            canvasEditor.off("selection:updated", handleSelectionUpdated);
            canvasEditor.off("selection:cleared", handleSelectionCleared);
        };
    }, [canvasEditor]);

    //Check if canvas is ready
    if (!canvasEditor) {
        return (
            <div className='p-4'>
                <p className='text-white/70 text-sm'>Canvas not ready</p>
            </div>
        )
    }

    // Add new text to canvas
    const addText = () => {
        if (!canvasEditor) return;

        const text = new IText("Edit this text", {
            left: canvasEditor.width / 2, //Center horizontally
            top: canvasEditor.height / 2, //Center vertically
            originX: "center", //Use center as horizontal origin point
            originY: "center", //Use center as vertical origin point
            fontFamily, //Use current font family setting
            fontSize: FONT_SIZES.default,
            fill: textColor, //Use current color setting
            textAlign, //Use current alignment setting
            editable: true, //Allow direct text editing on canvas
            selectable: true, //Allow object selection and transformation
        });

        canvasEditor.add(text);
        canvasEditor.setActiveObject(text);
        canvasEditor.requestRenderAll(); //Trigger canvas re-render

        setTimeout(() => {
            text.enterEditing(); //Switch to text editing mode
            text.selectAll(); //Select all text for easy editing
        }, 100);
    };

    // Delete selected text
    const deleteSelectedText = () => {
        if (!canvasEditor || !selectedText) return;
        canvasEditor.remove(selectedText);
        canvasEditor.requestRenderAll();
        setSelectedText(null);
    };

    // Apply font family to selected text
    const applyFontFamily = (family) => {
        if (!selectedText) return;
        setFontFamily(family); //Update local state
        selectedText.set("fontFamily", family); //Update Fabric.js object property
        canvasEditor.requestRenderAll(); //Re-render to show changes
    };

    // Apply font size to selected text
    const applyFontSize = (size) => {
        // Handle both direct values and array values from Slider component
        if (!selectedText) return;
        const newSize = Array.isArray(size) ? size[0] : size;
        setFontSize(newSize); //Update local state
        selectedText.set("fontSize", newSize); //Update Fabric.js object
        canvasEditor.requestRenderAll();
    };

    // Apply text alignment to selected text
    const applyTextAlign = (alignment) => {
        if (!selectedText) return;
        setTextAlign(alignment);
        selectedText.set("textAlign", alignment);
        canvasEditor.requestRenderAll();
    };

    // Apply text color to selected text
    const applyTextColor = (color) => {
        if (!selectedText) return;
        setTextColor(color);
        selectedText.set("fill", color);
        canvasEditor.requestRenderAll();
    };

    // Toggle text formatting
    const toggleFormat = (format) => {
        if (!selectedText) return;

        switch (format) {
            case "bold": {
                // Toggle between normal and bold font weight
                const current = selectedText.fontWeight || "normal";
                selectedText.set("fontWeight", current === "bold" ? "normal" : "bold");
                break;
            }
            case "italic": {
                // Toggle between normal and italic font style
                const current = selectedText.fontStyle || "normal";
                selectedText.set(
                    "fontStyle",
                    current === "italic" ? "normal" : "italic"
                );
                break;
            }
            case "underline": {
                // Toggle underline on/off
                const current = selectedText.underline || false;
                selectedText.set("underline", !current);
                break;
            }
        }

        canvasEditor.requestRenderAll();
        setChanged((c) => c + 1); // 👈 force rerender to update buttons
    };

    return (
        <div className='space-y-6'>
            <div className='space-y-4'>
                <div>
                    <h3 className='text-sm font-medium text-white mb-2'>Add Text</h3>
                    <p className='text-xs text-white/70 mb-4'>
                        Click to add editable text to your canvas
                    </p>
                </div>
                <Button onClick={addText} className="w-full" variant="primary">
                    <Type className="h-4 w-4 mr-2" />
                    Add Text
                </Button>
            </div>
            {/* Text Editing Controls - Show only when text is selected */}
            {selectedText && (
                <div className="border-t border-white/10 pt-6">
                    <h3 className="text-sm font-medium text-white mb-4">
                        Edit Selected Text
                    </h3>

                    {/* Font Family */}
                    <div className="space-y-2 mb-4">
                        <label className="text-xs text-white/70">Font Family</label>
                        <select
                            value={fontFamily}
                            onChange={(e) => applyFontFamily(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-700 border border-white/20 rounded text-white text-sm"
                        >
                            {FONT_FAMILIES.map((font) => (
                                <option key={font} value={font}>
                                    {font}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Font Size Slider */}
                    <div className="space-y-2 mb-4">
                        <div className="flex justify-between items-center">
                            <label className="text-xs text-white/70">Font Size</label>
                            <span className="text-xs text-white/70">{fontSize}px</span>
                        </div>
                        <Slider
                            value={[fontSize]} //Slider expects array format
                            onValueChange={applyFontSize} //Calls with array format
                            min={FONT_SIZES.min}
                            max={FONT_SIZES.max}
                            step={1}
                            className="w-full"
                        />
                    </div>

                    {/* Text Alignment */}
                    <div className="space-y-2 mb-4">
                        <label className="text-xs text-white/70">Text Alignment</label>
                        <div className="grid grid-cols-4 gap-1">
                            {[
                                ["left", AlignLeft],
                                ["center", AlignCenter],
                                ["right", AlignRight],
                                ["justify", AlignJustify],
                            ].map(([align, Icon]) => (
                                <Button
                                    key={align}
                                    onClick={() => applyTextAlign(align)}
                                    variant={textAlign === align ? "default" : "outline"} //Active state styling
                                    size="sm"
                                    className="p-2"
                                >
                                    <Icon className="h-4 w-4" />
                                </Button>
                            ))}
                        </div>
                    </div>
                    {/* Text Color */}
                    <div className="space-y-2 mb-4">
                        <label className="text-xs text-white/70">Text Color</label>
                        <div className="flex gap-2">
                            {/*Native color picker*/}
                            <input
                                type="color"
                                value={textColor}
                                onChange={(e) => applyTextColor(e.target.value)}
                                className="w-10 h-10 rounded border border-white/20 bg-transparent cursor-pointer"
                            />
                            {/*Text input for manual hex entry*/}
                            <Input
                                value={textColor}
                                onChange={(e) => applyTextColor(e.target.value)}
                                placeholder="#000000"
                                className="flex-1 bg-slate-700 border-white/20 text-white text-sm"
                            />
                        </div>
                    </div>
                    {/* Text Formatting */}
                    <div className="space-y-2 mb-4">
                        <label className="text-xs text-white/70">Formatting</label>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => toggleFormat("bold")}
                                variant={
                                    selectedText.fontWeight === "bold" ? "default" : "outline"
                                }//Show active state if text is bold
                                size="sm"
                                className="flex-1"
                            >
                                <Bold className="h-4 w-4" />
                            </Button>
                            <Button
                                onClick={() => toggleFormat("italic")}
                                variant={
                                    selectedText.fontStyle === "italic" ? "default" : "outline"
                                }//Show active state if text is italic
                                size="sm"
                                className="flex-1"
                            >
                                <Italic className="h-4 w-4" />
                            </Button>
                            <Button
                                onClick={() => toggleFormat("underline")}
                                variant={selectedText.underline ? "default" : "outline"}
                                size="sm"
                                className="flex-1"
                            >
                                <Underline className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Delete Text */}
                    <Button
                        onClick={deleteSelectedText}
                        variant="outline"
                        className="w-full text-red-400 border-red-400/20 hover:bg-red-400/10"
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Text
                    </Button>
                </div>
            )}

            {/* Instructions */}
            <div className="bg-slate-700/30 rounded-lg p-3">
                <p className="text-xs text-white/70">
                    <strong>Double-click</strong> any text to edit it directly on canvas.
                    <br />
                    <strong>Select</strong> text to see formatting options here.
                </p>
            </div>
        </div>
    );
};

export default TextControls;