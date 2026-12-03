<?php

namespace Tests\Unit;

use App\Models\Website;
use PHPUnit\Framework\TestCase;

class WebsiteStatusTest extends TestCase
{
    public function test_active_website_can_sync_and_be_managed(): void
    {
        $website = new Website(['status' => 'active']);

        $this->assertTrue($website->isActive());
        $this->assertFalse($website->isInactive());
        $this->assertFalse($website->isSuspended());

        $this->assertTrue($website->canSync());
        $this->assertTrue($website->canBeManaged());
    }

    public function test_inactive_website_cannot_sync_but_can_be_managed(): void
    {
        $website = new Website(['status' => 'inactive']);

        $this->assertFalse($website->isActive());
        $this->assertTrue($website->isInactive());
        $this->assertFalse($website->isSuspended());

        $this->assertFalse($website->canSync());
        $this->assertTrue($website->canBeManaged());
    }

    public function test_suspended_website_cannot_sync_or_be_managed(): void
    {
        $website = new Website(['status' => 'suspended']);

        $this->assertFalse($website->isActive());
        $this->assertFalse($website->isInactive());
        $this->assertTrue($website->isSuspended());

        $this->assertFalse($website->canSync());
        $this->assertFalse($website->canBeManaged());
    }
}
